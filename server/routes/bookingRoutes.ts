import { Router } from 'express';
import { withDbContext } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { enumerateDates, generateBookingCode, normalizeDateStr } from '../utils.js';

const router = Router();

router.post('/bookings/check-availability', async (req, res) => {
  try {
    const { workerId, startDate, endDate, numWorkers = 1, additionalCharges = 0 } = req.body;
    const dates = enumerateDates(String(startDate), String(endDate));
    if (!workerId || dates.length === 0) {
      return res.status(400).json({ error: 'Valid worker, start date, and end date are required' });
    }

    const result = await withDbContext({ bypassRls: true }, async (client) => {
      const wRes = await client.query(
        `SELECT id, daily_wage, transport_charge, working_hours_per_day FROM worker_profiles WHERE id = $1`,
        [Number(workerId)]
      );
      const worker = wRes.rows[0];
      if (!worker) throw Object.assign(new Error('Worker not found'), { statusCode: 404 });

      const conflictRes = await client.query<{ date: string; status: string }>(
        `SELECT date::text AS date, status
         FROM worker_availability
         WHERE worker_id = $1 AND date BETWEEN $2::date AND $3::date`,
        [Number(workerId), startDate, endDate]
      );

      const bookingConflictRes = await client.query<{ start_date: string; end_date: string }>(
        `SELECT start_date::text AS start_date, end_date::text AS end_date
         FROM bookings
         WHERE worker_id = $1
           AND status IN ('accepted', 'confirmed', 'in_progress')
           AND daterange(start_date, end_date, '[]') && daterange($2::date, $3::date, '[]')`,
        [Number(workerId), startDate, endDate]
      );

      const conflictingDates = new Set<string>();
      const pendingDates: string[] = [];

      for (const row of conflictRes.rows) {
        const dt = normalizeDateStr(row.date);
        if (row.status === 'booked' || row.status === 'unavailable') conflictingDates.add(dt);
        if (row.status === 'pending') pendingDates.push(dt);
      }

      for (const b of bookingConflictRes.rows) {
        const bDates = enumerateDates(normalizeDateStr(b.start_date), normalizeDateStr(b.end_date));
        for (const d of bDates) {
          if (dates.includes(d)) conflictingDates.add(d);
        }
      }

      const dailyWage = Number(worker.daily_wage);
      const transportCharge = Number(worker.transport_charge);
      const numDays = dates.length;
      const workersCount = Math.max(1, Number(numWorkers) || 1);
      const extra = Math.max(0, Number(additionalCharges) || 0);
      const labourCost = dailyWage * numDays * workersCount;
      const totalAmount = labourCost + transportCharge + extra;

      return {
        available: conflictingDates.size === 0,
        conflictingDates: Array.from(conflictingDates).sort(),
        pendingDates: pendingDates.sort(),
        estimate: {
          dailyWage,
          numDays,
          numWorkers: workersCount,
          workingHoursPerDay: Number(worker.working_hours_per_day),
          labourCost,
          transportCharge,
          additionalCharges: extra,
          totalAmount,
        },
      };
    });

    res.json(result);
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

router.post('/bookings', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const {
      workerId,
      skillId = null,
      workTypeLabel = '',
      workLocation,
      workVillage,
      startDate,
      endDate,
      numWorkers = 1,
      workingHoursPerDay,
      additionalCharges = 0,
      instructions = '',
      paymentMethod = 'cash',
    } = req.body;

    const dates = enumerateDates(String(startDate), String(endDate));
    if (!workerId || dates.length === 0 || !workLocation?.trim() || !workVillage?.trim()) {
      return res.status(400).json({ error: 'Please fill all required booking fields and valid dates' });
    }
    if (!['cash', 'upi'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Payment method must be cash or upi' });
    }

    const created = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const fpRes = await client.query<{ id: number; user_id: number }>(
        `SELECT id, user_id FROM farmer_profiles WHERE user_id = $1`,
        [req.user!.userId]
      );
      const farmer = fpRes.rows[0];
      if (!farmer) throw Object.assign(new Error('Farmer profile not found'), { statusCode: 404 });

      const fuRes = await client.query<{ full_name: string }>(`SELECT full_name FROM users WHERE id = $1`, [
        req.user!.userId,
      ]);
      const farmerName = fuRes.rows[0]?.full_name || 'Farmer';

      // Lock worker row to safely inspect availability
      const wRes = await client.query<{
        id: number;
        user_id: number;
        daily_wage: string;
        transport_charge: string;
        working_hours_per_day: number;
      }>(
        `SELECT id, user_id, daily_wage, transport_charge, working_hours_per_day
         FROM worker_profiles WHERE id = $1 FOR UPDATE`,
        [Number(workerId)]
      );
      const worker = wRes.rows[0];
      if (!worker) throw Object.assign(new Error('Worker not found'), { statusCode: 404 });

      // Prevent booking unavailable or already confirmed dates
      const availConflicts = await client.query<{ date: string; status: string }>(
        `SELECT date::text AS date, status
         FROM worker_availability
         WHERE worker_id = $1 AND date BETWEEN $2::date AND $3::date AND status IN ('booked', 'unavailable')`,
        [worker.id, startDate, endDate]
      );
      if (availConflicts.rows.length > 0) {
        throw Object.assign(
          new Error(
            `Worker is not available on: ${availConflicts.rows.map((r) => normalizeDateStr(r.date)).join(', ')}`
          ),
          { statusCode: 409 }
        );
      }

      const bookingConflicts = await client.query(
        `SELECT id FROM bookings
         WHERE worker_id = $1
           AND status IN ('accepted', 'confirmed', 'in_progress')
           AND daterange(start_date, end_date, '[]') && daterange($2::date, $3::date, '[]')`,
        [worker.id, startDate, endDate]
      );
      if (bookingConflicts.rows.length > 0) {
        throw Object.assign(new Error('Worker already has a confirmed booking during these dates'), {
          statusCode: 409,
        });
      }

      let resolvedSkillLabel = workTypeLabel.trim();
      if (skillId && !resolvedSkillLabel) {
        const sRes = await client.query(`SELECT name_mr, name_en FROM agricultural_skills WHERE id = $1`, [
          Number(skillId),
        ]);
        if (sRes.rows[0]) {
          resolvedSkillLabel = `${sRes.rows[0].name_mr} / ${sRes.rows[0].name_en}`;
        }
      }
      if (!resolvedSkillLabel) resolvedSkillLabel = 'Agricultural Work';

      const dailyWage = Number(worker.daily_wage);
      const transportCharge = Number(worker.transport_charge);
      const numDays = dates.length;
      const workersCount = Math.max(1, Number(numWorkers) || 1);
      const hours = Number(workingHoursPerDay) || Number(worker.working_hours_per_day) || 8;
      const extra = Math.max(0, Number(additionalCharges) || 0);
      const totalAmount = dailyWage * numDays * workersCount + transportCharge + extra;
      const bookingCode = generateBookingCode();

      const bRes = await client.query(
        `INSERT INTO bookings (
           booking_code, farmer_id, worker_id, skill_id, work_type_label, work_location, work_village,
           start_date, end_date, num_days, num_workers, working_hours_per_day,
           daily_wage_snapshot, transport_charge_snapshot, additional_charges, total_amount,
           instructions, status
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::date,$9::date,$10,$11,$12,$13,$14,$15,$16,$17,'pending')
         RETURNING *`,
        [
          bookingCode,
          farmer.id,
          worker.id,
          skillId ? Number(skillId) : null,
          resolvedSkillLabel,
          workLocation.trim(),
          workVillage.trim(),
          startDate,
          endDate,
          numDays,
          workersCount,
          hours,
          dailyWage,
          transportCharge,
          extra,
          totalAmount,
          instructions.trim(),
        ]
      );
      const booking = bRes.rows[0];

      await client.query(
        `INSERT INTO payments (booking_id, amount, method, status) VALUES ($1, $2, $3, 'pending')`,
        [booking.id, totalAmount, paymentMethod]
      );

      // Mark dates as pending if currently unscheduled
      for (const dt of dates) {
        await client.query(
          `INSERT INTO worker_availability (worker_id, date, status, booking_id, note)
           VALUES ($1, $2::date, 'pending', $3, 'Pending booking request')
           ON CONFLICT (worker_id, date) DO NOTHING`,
          [worker.id, dt, booking.id]
        );
      }

      await client.query(
        `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
         VALUES ($1, 'booking', 'नवीन बुकिंग विनंती', 'नया बुकिंग अनुरोध', 'New Booking Request', $2, $3, $4, $5)`,
        [
          worker.user_id,
          `${farmerName} यांनी ${startDate} ते ${endDate} साठी बुकिंग (${bookingCode}) पाठवली आहे.`,
          `${farmerName} ने ${startDate} से ${endDate} के लिए बुकिंग (${bookingCode}) भेजी है।`,
          `${farmerName} sent booking request ${bookingCode} for ${startDate} to ${endDate}.`,
          booking.id,
        ]
      );

      return {
        ...booking,
        start_date: normalizeDateStr(booking.start_date),
        end_date: normalizeDateStr(booking.end_date),
      };
    });

    res.status(201).json({ booking: created });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

router.get('/bookings', requireAuth(['farmer', 'worker', 'admin']), async (req: AuthedRequest, res) => {
  try {
    const rows = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const resData = await client.query(
        `SELECT
           b.*,
           b.start_date::text AS start_date,
           b.end_date::text AS end_date,
           fu.full_name AS farmer_name, fu.mobile AS farmer_mobile, fp.village AS farmer_village, fp.district AS farmer_district,
           wu.full_name AS worker_name, wu.mobile AS worker_mobile, wu.profile_photo_url AS worker_photo,
           wp.village AS worker_village, wp.district AS worker_district, wp.is_verified AS worker_verified,
           wp.privacy_show_mobile AS worker_privacy_show_mobile, wp.whatsapp_consent AS worker_whatsapp_consent,
           p.method AS payment_method, p.status AS payment_status, p.upi_reference, p.paid_at,
           r.id AS review_id, r.rating AS review_rating, r.comment AS review_comment
         FROM bookings b
         JOIN farmer_profiles fp ON fp.id = b.farmer_id
         JOIN users fu ON fu.id = fp.user_id
         JOIN worker_profiles wp ON wp.id = b.worker_id
         JOIN users wu ON wu.id = wp.user_id
         LEFT JOIN payments p ON p.booking_id = b.id
         LEFT JOIN reviews r ON r.booking_id = b.id
         ORDER BY b.created_at DESC`
      );
      return resData.rows.map((row) => ({
        ...row,
        start_date: normalizeDateStr(row.start_date),
        end_date: normalizeDateStr(row.end_date),
        daily_wage_snapshot: Number(row.daily_wage_snapshot),
        transport_charge_snapshot: Number(row.transport_charge_snapshot),
        additional_charges: Number(row.additional_charges),
        total_amount: Number(row.total_amount),
        worker_mobile:
          row.worker_privacy_show_mobile || ['confirmed', 'in_progress', 'completed'].includes(row.status)
            ? row.worker_mobile
            : null,
      }));
    });
    res.json({ bookings: rows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/bookings/:id/status', requireAuth(['farmer', 'worker', 'admin']), async (req: AuthedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    const { action, reason = '' } = req.body;
    if (!['accept', 'reject', 'confirm', 'start', 'complete', 'cancel'].includes(action)) {
      return res.status(400).json({ error: 'Invalid booking action' });
    }

    const updated = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const bRes = await client.query(
        `SELECT b.*, b.start_date::text AS start_str, b.end_date::text AS end_str,
                fp.user_id AS farmer_user_id, fu.full_name AS farmer_name,
                wp.user_id AS worker_user_id, wu.full_name AS worker_name
         FROM bookings b
         JOIN farmer_profiles fp ON fp.id = b.farmer_id
         JOIN users fu ON fu.id = fp.user_id
         JOIN worker_profiles wp ON wp.id = b.worker_id
         JOIN users wu ON wu.id = wp.user_id
         WHERE b.id = $1`,
        [bookingId]
      );
      const booking = bRes.rows[0];
      if (!booking) throw Object.assign(new Error('Booking not found'), { statusCode: 404 });

      const isFarmer = req.user!.role === 'farmer' && booking.farmer_user_id === req.user!.userId;
      const isWorker = req.user!.role === 'worker' && booking.worker_user_id === req.user!.userId;
      const isAdmin = req.user!.role === 'admin';

      if (!isFarmer && !isWorker && !isAdmin) {
        throw Object.assign(new Error('Unauthorized for this booking'), { statusCode: 403 });
      }

      const startStr = normalizeDateStr(booking.start_str);
      const endStr = normalizeDateStr(booking.end_str);
      const dates = enumerateDates(startStr, endStr);
      let nextStatus = booking.status;

      if (action === 'accept' || action === 'confirm') {
        if (!isWorker && !isAdmin) throw Object.assign(new Error('Only the worker can accept'), { statusCode: 403 });
        if (!['pending', 'accepted'].includes(booking.status)) {
          throw Object.assign(new Error('Only pending bookings can be accepted'), { statusCode: 400 });
        }

        // Lock worker row & verify no overlapping confirmed bookings
        await client.query(`SELECT id FROM worker_profiles WHERE id = $1 FOR UPDATE`, [booking.worker_id]);

        const overlapRes = await client.query(
          `SELECT id, booking_code FROM bookings
           WHERE worker_id = $1 AND id <> $2
             AND status IN ('accepted', 'confirmed', 'in_progress')
             AND daterange(start_date, end_date, '[]') && daterange($3::date, $4::date, '[]')`,
          [booking.worker_id, booking.id, startStr, endStr]
        );
        if (overlapRes.rows.length > 0) {
          throw Object.assign(
            new Error(`Cannot accept: overlaps with confirmed booking ${overlapRes.rows[0].booking_code}`),
            { statusCode: 409 }
          );
        }

        const unavailRes = await client.query(
          `SELECT date::text AS date FROM worker_availability
           WHERE worker_id = $1 AND date BETWEEN $2::date AND $3::date AND status = 'unavailable'`,
          [booking.worker_id, startStr, endStr]
        );
        if (unavailRes.rows.length > 0) {
          throw Object.assign(new Error('Cannot accept: you marked some of these dates as unavailable'), {
            statusCode: 409,
          });
        }

        nextStatus = 'confirmed';
        await client.query(`UPDATE bookings SET status = 'confirmed', updated_at = NOW() WHERE id = $1`, [booking.id]);

        // Mark every date in range as BOOKED (Red)
        for (const dt of dates) {
          await client.query(
            `INSERT INTO worker_availability (worker_id, date, status, booking_id, note, updated_at)
             VALUES ($1, $2::date, 'booked', $3, $4, NOW())
             ON CONFLICT (worker_id, date)
             DO UPDATE SET status = 'booked', booking_id = $3, note = $4, updated_at = NOW()`,
            [booking.worker_id, dt, booking.id, `Booked: ${booking.booking_code}`]
          );
        }

        await client.query(
          `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
           VALUES ($1, 'booking', 'बुकिंग स्वीकारली व निश्चित झाली!', 'बुकिंग स्वीकार और पक्की हुई!', 'Booking Accepted & Confirmed!', $2, $3, $4, $5)`,
          [
            booking.farmer_user_id,
            `${booking.worker_name} यांनी तुमची बुकिंग (${booking.booking_code}) स्वीकारली आहे. एकूण रक्कम: ₹${booking.total_amount}`,
            `${booking.worker_name} ने आपकी बुकिंग (${booking.booking_code}) स्वीकार कर ली है। कुल राशि: ₹${booking.total_amount}`,
            `${booking.worker_name} accepted and confirmed booking ${booking.booking_code}. Estimated total: ₹${booking.total_amount}`,
            booking.id,
          ]
        );
      } else if (action === 'reject') {
        if (!isWorker && !isAdmin) throw Object.assign(new Error('Only the worker can reject'), { statusCode: 403 });
        if (booking.status !== 'pending') {
          throw Object.assign(new Error('Only pending bookings can be rejected'), { statusCode: 400 });
        }
        nextStatus = 'rejected';
        await client.query(
          `UPDATE bookings SET status = 'rejected', cancellation_reason = $1, updated_at = NOW() WHERE id = $2`,
          [reason, booking.id]
        );
        await client.query(
          `DELETE FROM worker_availability WHERE booking_id = $1 AND status = 'pending'`,
          [booking.id]
        );
        await client.query(
          `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
           VALUES ($1, 'booking', 'बुकिंग नाकारली', 'बुकिंग अस्वीकृत', 'Booking Rejected', $2, $3, $4, $5)`,
          [
            booking.farmer_user_id,
            `${booking.worker_name} यांनी बुकिंग ${booking.booking_code} नाकारली आहे.`,
            `${booking.worker_name} ने बुकिंग ${booking.booking_code} अस्वीकार कर दी है।`,
            `${booking.worker_name} rejected booking ${booking.booking_code}.`,
            booking.id,
          ]
        );
      } else if (action === 'start') {
        if (!isWorker && !isAdmin) throw Object.assign(new Error('Only worker can start work'), { statusCode: 403 });
        nextStatus = 'in_progress';
        await client.query(`UPDATE bookings SET status = 'in_progress', updated_at = NOW() WHERE id = $1`, [booking.id]);
      } else if (action === 'complete') {
        if (!['confirmed', 'in_progress', 'accepted'].includes(booking.status)) {
          throw Object.assign(new Error('Only confirmed or in-progress bookings can be completed'), {
            statusCode: 400,
          });
        }
        nextStatus = 'completed';
        await client.query(`UPDATE bookings SET status = 'completed', updated_at = NOW() WHERE id = $1`, [booking.id]);
        await client.query(
          `UPDATE worker_profiles
           SET completed_jobs_count = (SELECT COUNT(*) FROM bookings WHERE worker_id = $1 AND status = 'completed')
           WHERE id = $1`,
          [booking.worker_id]
        );
        await client.query(
          `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
           VALUES ($1, 'booking', 'काम पूर्ण झाले!', 'काम पूरा हुआ!', 'Work Completed!', $2, $3, $4, $5)`,
          [
            booking.farmer_user_id,
            `बुकिंग ${booking.booking_code} चे काम पूर्ण झाले आहे. कृपया मजुरांना अभिप्राय (Review) द्या.`,
            `बुकिंग ${booking.booking_code} का काम पूरा हो गया है। कृपया समीक्षा (Review) दें।`,
            `Work for booking ${booking.booking_code} is marked completed. You can now submit a review.`,
            booking.id,
          ]
        );
      } else if (action === 'cancel') {
        if (!['pending', 'accepted', 'confirmed'].includes(booking.status)) {
          throw Object.assign(new Error('Cannot cancel completed or already cancelled booking'), { statusCode: 400 });
        }
        nextStatus = 'cancelled';
        await client.query(
          `UPDATE bookings SET status = 'cancelled', cancellation_reason = $1, updated_at = NOW() WHERE id = $2`,
          [reason, booking.id]
        );
        // Free up calendar dates tied to this booking
        await client.query(`DELETE FROM worker_availability WHERE booking_id = $1`, [booking.id]);

        const notifyUserId = isFarmer ? booking.worker_user_id : booking.farmer_user_id;
        await client.query(
          `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
           VALUES ($1, 'booking', 'बुकिंग रद्द झाली', 'बुकिंग रद्द हुई', 'Booking Cancelled', $2, $3, $4, $5)`,
          [
            notifyUserId,
            `बुकिंग ${booking.booking_code} रद्द करण्यात आली आहे.`,
            `बुकिंग ${booking.booking_code} रद्द कर दी गई है।`,
            `Booking ${booking.booking_code} has been cancelled.`,
            booking.id,
          ]
        );
      }

      return { id: booking.id, status: nextStatus };
    });

    res.json({ booking: updated });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

router.patch('/bookings/:id/reschedule', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    const { startDate, endDate } = req.body;
    const dates = enumerateDates(String(startDate), String(endDate));
    if (dates.length === 0) {
      return res.status(400).json({ error: 'Valid new start and end dates are required' });
    }

    const updated = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const bRes = await client.query(
        `SELECT b.*, b.start_date::text AS start_str, b.end_date::text AS end_str,
                fp.user_id AS farmer_user_id, wp.user_id AS worker_user_id
         FROM bookings b
         JOIN farmer_profiles fp ON fp.id = b.farmer_id
         JOIN worker_profiles wp ON wp.id = b.worker_id
         WHERE b.id = $1`,
        [bookingId]
      );
      const booking = bRes.rows[0];
      if (!booking) throw Object.assign(new Error('Booking not found'), { statusCode: 404 });
      if (booking.farmer_user_id !== req.user!.userId) {
        throw Object.assign(new Error('Not authorized'), { statusCode: 403 });
      }
      if (!['pending', 'accepted', 'confirmed'].includes(booking.status)) {
        throw Object.assign(new Error('Only upcoming bookings can be rescheduled'), { statusCode: 400 });
      }

      const conflictRes = await client.query(
        `SELECT id FROM bookings
         WHERE worker_id = $1 AND id <> $2
           AND status IN ('accepted', 'confirmed', 'in_progress')
           AND daterange(start_date, end_date, '[]') && daterange($3::date, $4::date, '[]')`,
        [booking.worker_id, booking.id, startDate, endDate]
      );
      if (conflictRes.rows.length > 0) {
        throw Object.assign(new Error('Worker already has a confirmed booking during the new dates'), {
          statusCode: 409,
        });
      }

      const unavailRes = await client.query(
        `SELECT date::text AS date FROM worker_availability
         WHERE worker_id = $1 AND date BETWEEN $2::date AND $3::date AND status = 'unavailable'`,
        [booking.worker_id, startDate, endDate]
      );
      if (unavailRes.rows.length > 0) {
        throw Object.assign(new Error('Worker is unavailable on the selected new dates'), { statusCode: 409 });
      }

      const newNumDays = dates.length;
      const newTotal =
        Number(booking.daily_wage_snapshot) * newNumDays * Number(booking.num_workers) +
        Number(booking.transport_charge_snapshot) +
        Number(booking.additional_charges);

      await client.query(`DELETE FROM worker_availability WHERE booking_id = $1`, [booking.id]);

      await client.query(
        `UPDATE bookings
         SET rescheduled_from_start = start_date,
             rescheduled_from_end = end_date,
             start_date = $1::date,
             end_date = $2::date,
             num_days = $3,
             total_amount = $4,
             status = 'pending',
             updated_at = NOW()
         WHERE id = $5`,
        [startDate, endDate, newNumDays, newTotal, booking.id]
      );

      await client.query(`UPDATE payments SET amount = $1, updated_at = NOW() WHERE booking_id = $2`, [
        newTotal,
        booking.id,
      ]);

      for (const dt of dates) {
        await client.query(
          `INSERT INTO worker_availability (worker_id, date, status, booking_id, note)
           VALUES ($1, $2::date, 'pending', $3, 'Rescheduled booking request')
           ON CONFLICT (worker_id, date) DO NOTHING`,
          [booking.worker_id, dt, booking.id]
        );
      }

      await client.query(
        `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
         VALUES ($1, 'booking', 'बुकिंगची तारीख बदलली', 'बुकिंग की तारीख बदली गई', 'Booking Rescheduled', $2, $3, $4, $5)`,
        [
          booking.worker_user_id,
          `बुकिंग ${booking.booking_code} च्या नवीन तारखा ${startDate} ते ${endDate} आहेत. कृपया स्वीकार करा.`,
          `बुकिंग ${booking.booking_code} की नई तारीखें ${startDate} से ${endDate} हैं। कृपया स्वीकार करें।`,
          `Booking ${booking.booking_code} was rescheduled to ${startDate} - ${endDate}. Please review and accept.`,
          booking.id,
        ]
      );

      return { id: booking.id, startDate, endDate, numDays: newNumDays, totalAmount: newTotal };
    });

    res.json({ booking: updated });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

router.patch('/bookings/:id/payment', requireAuth(['farmer', 'worker', 'admin']), async (req: AuthedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    const { method, status, upiReference = '' } = req.body;
    await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      await client.query(
        `UPDATE payments
         SET method = COALESCE($1, method),
             status = COALESCE($2, status),
             upi_reference = COALESCE($3, upi_reference),
             paid_at = CASE WHEN $2 = 'paid' THEN NOW() ELSE paid_at END,
             updated_at = NOW()
         WHERE booking_id = $4`,
        [method || null, status || null, upiReference || null, bookingId]
      );
    });
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/bookings/:id/review', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    const { rating, comment = '' } = req.body;
    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const bRes = await client.query(
        `SELECT b.*, fp.user_id AS farmer_user_id, wp.user_id AS worker_user_id
         FROM bookings b
         JOIN farmer_profiles fp ON fp.id = b.farmer_id
         JOIN worker_profiles wp ON wp.id = b.worker_id
         WHERE b.id = $1`,
        [bookingId]
      );
      const booking = bRes.rows[0];
      if (!booking) throw Object.assign(new Error('Booking not found'), { statusCode: 404 });
      if (booking.farmer_user_id !== req.user!.userId) {
        throw Object.assign(new Error('Unauthorized'), { statusCode: 403 });
      }
      if (booking.status !== 'completed') {
        throw Object.assign(new Error('Reviews can only be submitted after work is completed'), { statusCode: 400 });
      }

      await client.query(
        `INSERT INTO reviews (booking_id, farmer_id, worker_id, rating, comment)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (booking_id) DO UPDATE SET rating = $4, comment = $5`,
        [booking.id, booking.farmer_id, booking.worker_id, numericRating, comment.trim()]
      );

      await client.query(
        `UPDATE worker_profiles
         SET rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE worker_id = $1), 0),
             rating_count = (SELECT COUNT(*) FROM reviews WHERE worker_id = $1)
         WHERE id = $1`,
        [booking.worker_id]
      );

      await client.query(
        `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
         VALUES ($1, 'review', 'नवीन रेटिंग मिळाली!', 'नई रेटिंग मिली!', 'New Review Received!', $2, $3, $4, $5)`,
        [
          booking.worker_user_id,
          `तुम्हाला बुकिंग ${booking.booking_code} साठी ${numericRating}★ रेटिंग मिळाली आहे.`,
          `आपको बुकिंग ${booking.booking_code} के लिए ${numericRating}★ रेटिंग मिली है।`,
          `You received a ${numericRating}★ rating for booking ${booking.booking_code}.`,
          booking.id,
        ]
      );
    });

    res.status(201).json({ ok: true });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

export default router;
