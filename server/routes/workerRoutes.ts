import { Router } from 'express';
import { withDbContext } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { enumerateDates, haversineKm, normalizeDateStr } from '../utils.js';

const router = Router();

router.get('/skills', async (_req, res) => {
  try {
    const rows = await withDbContext({ bypassRls: true }, async (client) => {
      const r = await client.query(
        `SELECT id, slug, name_en, name_mr, name_hi, icon_name, is_active
         FROM agricultural_skills
         WHERE is_active = true
         ORDER BY id ASC`
      );
      return r.rows;
    });
    res.json({ skills: rows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/workers', async (req: AuthedRequest, res) => {
  try {
    const {
      q = '',
      village = '',
      district = '',
      skillId = '',
      minWage = '',
      maxWage = '',
      startDate = '',
      endDate = '',
      minExp = '',
      minRating = '',
      verifiedOnly = '',
      lat = '',
      lng = '',
      radiusKm = '',
      sort = 'rating_desc',
    } = req.query as Record<string, string>;

    const todayStr = new Date().toISOString().slice(0, 10);

    const data = await withDbContext({ bypassRls: true }, async (client) => {
      const rows = await client.query(
        `SELECT
           wp.*,
           u.full_name, u.mobile, u.email, u.profile_photo_url, u.status AS user_status, u.is_demo
         FROM worker_profiles wp
         JOIN users u ON u.id = wp.user_id
         WHERE u.role = 'worker' AND u.status = 'active'`
      );

      const skillsRes = await client.query(
        `SELECT ws.worker_id, ag.id, ag.slug, ag.name_en, ag.name_mr, ag.name_hi, ag.icon_name
         FROM worker_skills ws
         JOIN agricultural_skills ag ON ag.id = ws.skill_id
         WHERE ag.is_active = true`
      );

      const skillsByWorker = new Map<number, any[]>();
      for (const s of skillsRes.rows) {
        const arr = skillsByWorker.get(s.worker_id) || [];
        arr.push(s);
        skillsByWorker.set(s.worker_id, arr);
      }

      // Fetch availability for today or requested range
      const checkStart = startDate || todayStr;
      const checkEnd = endDate || checkStart;

      const availRes = await client.query(
        `SELECT worker_id, date::text AS date, status
         FROM worker_availability
         WHERE date BETWEEN $1::date AND $2::date`,
        [checkStart, checkEnd]
      );
      const availByWorker = new Map<number, Array<{ date: string; status: string }>>();
      for (const a of availRes.rows) {
        const arr = availByWorker.get(a.worker_id) || [];
        arr.push({ date: normalizeDateStr(a.date), status: a.status });
        availByWorker.set(a.worker_id, arr);
      }

      // Check overlapping confirmed bookings in [checkStart, checkEnd]
      const busyRes = await client.query(
        `SELECT DISTINCT worker_id
         FROM bookings
         WHERE status IN ('accepted', 'confirmed', 'in_progress')
           AND daterange(start_date, end_date, '[]') && daterange($1::date, $2::date, '[]')`,
        [checkStart, checkEnd]
      );
      const busySet = new Set(busyRes.rows.map((r) => r.worker_id));

      const refLat = lat ? Number(lat) : null;
      const refLng = lng ? Number(lng) : null;

      let workers: any[] = rows.rows.map((w: any) => {
        const wSkills = skillsByWorker.get(w.id) || [];
        const wAvail = availByWorker.get(w.id) || [];
        const hasUnavailable = wAvail.some((d) => d.status === 'booked' || d.status === 'unavailable');
        const hasPending = wAvail.some((d) => d.status === 'pending');
        const isBooked = busySet.has(w.id) || hasUnavailable;
        const availability_status = isBooked ? 'booked' : hasPending ? 'pending' : 'available';

        const distance_km =
          refLat !== null && refLng !== null && !Number.isNaN(refLat) && !Number.isNaN(refLng)
            ? haversineKm(refLat, refLng, Number(w.latitude), Number(w.longitude))
            : null;

        // Respect privacy: mask mobile in public directory if privacy_show_mobile is false
        const safeMobile = w.privacy_show_mobile ? w.mobile : null;

        return {
          ...w,
          mobile: safeMobile,
          daily_wage: Number(w.daily_wage),
          hourly_wage: w.hourly_wage ? Number(w.hourly_wage) : null,
          transport_charge: Number(w.transport_charge),
          rating_avg: Number(w.rating_avg),
          skills: wSkills,
          availability_status,
          distance_km,
        };
      });

      // Apply filters
      if (q.trim()) {
        const ql = q.trim().toLowerCase();
        workers = workers.filter(
          (w) =>
            w.full_name.toLowerCase().includes(ql) ||
            w.village.toLowerCase().includes(ql) ||
            w.district.toLowerCase().includes(ql) ||
            w.taluka.toLowerCase().includes(ql) ||
            w.current_location.toLowerCase().includes(ql) ||
            w.skills.some(
              (s: any) =>
                s.name_en.toLowerCase().includes(ql) ||
                s.name_mr.toLowerCase().includes(ql) ||
                s.name_hi.toLowerCase().includes(ql)
            )
        );
      }
      if (village.trim()) {
        const vl = village.trim().toLowerCase();
        workers = workers.filter((w) => w.village.toLowerCase().includes(vl) || w.taluka.toLowerCase().includes(vl));
      }
      if (district.trim()) {
        const dl = district.trim().toLowerCase();
        workers = workers.filter((w) => w.district.toLowerCase().includes(dl));
      }
      if (skillId) {
        const sid = Number(skillId);
        workers = workers.filter((w) => w.skills.some((s: any) => s.id === sid));
      }
      if (minWage) {
        workers = workers.filter((w) => w.daily_wage >= Number(minWage));
      }
      if (maxWage) {
        workers = workers.filter((w) => w.daily_wage <= Number(maxWage));
      }
      if (minExp) {
        workers = workers.filter((w) => Number(w.experience_years) >= Number(minExp));
      }
      if (minRating) {
        workers = workers.filter((w) => w.rating_avg >= Number(minRating));
      }
      if (verifiedOnly === 'true') {
        workers = workers.filter((w) => w.is_verified);
      }
      if (startDate || endDate || sort === 'available_now') {
        if (startDate || endDate) {
          workers = workers.filter((w) => w.availability_status !== 'booked');
        }
      }
      if (radiusKm && refLat !== null && refLng !== null) {
        const rad = Number(radiusKm);
        workers = workers.filter((w) => w.distance_km === null || w.distance_km <= rad);
      }

      // Sort
      if (sort === 'wage_asc') {
        workers.sort((a, b) => a.daily_wage - b.daily_wage);
      } else if (sort === 'nearest') {
        workers.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
      } else if (sort === 'exp_desc') {
        workers.sort((a, b) => Number(b.experience_years) - Number(a.experience_years));
      } else if (sort === 'available_now') {
        workers.sort((a, b) => {
          const rank = (s: string) => (s === 'available' ? 0 : s === 'pending' ? 1 : 2);
          return rank(a.availability_status) - rank(b.availability_status) || b.rating_avg - a.rating_avg;
        });
      } else {
        workers.sort((a, b) => b.rating_avg - a.rating_avg || b.completed_jobs_count - a.completed_jobs_count);
      }

      return workers;
    });

    res.json({ workers: data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Worker Dashboard routes (must come before /:id)
router.get('/workers/me/availability', requireAuth(['worker']), async (req: AuthedRequest, res) => {
  try {
    const rows = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const wpRes = await client.query<{ id: number }>('SELECT id FROM worker_profiles WHERE user_id = $1', [
        req.user!.userId,
      ]);
      const workerId = wpRes.rows[0]?.id;
      if (!workerId) return [];
      const avRes = await client.query(
        `SELECT date::text AS date, status, booking_id, note
         FROM worker_availability
         WHERE worker_id = $1
         ORDER BY date ASC`,
        [workerId]
      );
      return avRes.rows.map((r) => ({ ...r, date: normalizeDateStr(r.date) }));
    });
    res.json({ availability: rows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/workers/me/availability', requireAuth(['worker']), async (req: AuthedRequest, res) => {
  try {
    const { dates, startDate, endDate, status, note = '' } = req.body;
    if (!['available', 'unavailable'].includes(status)) {
      return res.status(400).json({ error: 'Status must be available or unavailable' });
    }
    const targetDates: string[] = Array.isArray(dates) && dates.length > 0 ? dates : enumerateDates(startDate, endDate);
    if (targetDates.length === 0) {
      return res.status(400).json({ error: 'Please select at least one valid date' });
    }

    await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const wpRes = await client.query<{ id: number }>('SELECT id FROM worker_profiles WHERE user_id = $1', [
        req.user!.userId,
      ]);
      const workerId = wpRes.rows[0]?.id;
      if (!workerId) throw Object.assign(new Error('Worker profile not found'), { statusCode: 404 });

      for (const dt of targetDates) {
        const existing = await client.query<{ status: string }>(
          `SELECT status FROM worker_availability WHERE worker_id = $1 AND date = $2::date`,
          [workerId, dt]
        );
        if (existing.rows[0]?.status === 'booked') {
          throw Object.assign(
            new Error(`Cannot override booked date ${dt}. Please cancel or complete the booking first.`),
            { statusCode: 409 }
          );
        }

        if (status === 'available') {
          await client.query(`DELETE FROM worker_availability WHERE worker_id = $1 AND date = $2::date AND status = 'unavailable'`, [
            workerId,
            dt,
          ]);
        } else {
          await client.query(
            `INSERT INTO worker_availability (worker_id, date, status, note, updated_at)
             VALUES ($1, $2::date, 'unavailable', $3, NOW())
             ON CONFLICT (worker_id, date) DO UPDATE SET status = 'unavailable', note = $3, updated_at = NOW()`,
            [workerId, dt, note]
          );
        }
      }
    });

    res.json({ ok: true });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

router.put('/workers/me/profile', requireAuth(['worker']), async (req: AuthedRequest, res) => {
  try {
    const {
      full_name,
      profile_photo_url,
      village,
      current_location,
      taluka,
      district,
      state,
      latitude,
      longitude,
      gender,
      age,
      experience_years,
      daily_wage,
      hourly_wage,
      working_hours_per_day,
      available_working_days,
      transport_charge,
      max_travel_distance_km,
      bio,
      privacy_show_mobile,
      whatsapp_consent,
      emergency_contact,
      skill_ids,
    } = req.body;

    await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      if (full_name || profile_photo_url !== undefined) {
        await client.query(
          `UPDATE users
           SET full_name = COALESCE($1, full_name),
               profile_photo_url = COALESCE($2, profile_photo_url),
               updated_at = NOW()
           WHERE id = $3`,
          [full_name?.trim() || null, profile_photo_url ?? null, req.user!.userId]
        );
      }

      const wpRes = await client.query<{ id: number }>(
        `UPDATE worker_profiles
         SET village = COALESCE($1, village),
             current_location = COALESCE($2, current_location),
             taluka = COALESCE($3, taluka),
             district = COALESCE($4, district),
             state = COALESCE($5, state),
             latitude = COALESCE($6, latitude),
             longitude = COALESCE($7, longitude),
             gender = COALESCE($8, gender),
             age = $9,
             experience_years = COALESCE($10, experience_years),
             daily_wage = COALESCE($11, daily_wage),
             hourly_wage = $12,
             working_hours_per_day = COALESCE($13, working_hours_per_day),
             available_working_days = COALESCE($14, available_working_days),
             transport_charge = COALESCE($15, transport_charge),
             max_travel_distance_km = COALESCE($16, max_travel_distance_km),
             bio = COALESCE($17, bio),
             privacy_show_mobile = COALESCE($18, privacy_show_mobile),
             whatsapp_consent = COALESCE($19, whatsapp_consent),
             emergency_contact = COALESCE($20, emergency_contact),
             updated_at = NOW()
         WHERE user_id = $21
         RETURNING id`,
        [
          village?.trim() || null,
          current_location?.trim() || null,
          taluka?.trim() ?? null,
          district?.trim() || null,
          state?.trim() || null,
          latitude !== undefined ? Number(latitude) : null,
          longitude !== undefined ? Number(longitude) : null,
          gender ?? null,
          age ? Number(age) : null,
          experience_years !== undefined ? Number(experience_years) : null,
          daily_wage !== undefined ? Number(daily_wage) : null,
          hourly_wage ? Number(hourly_wage) : null,
          working_hours_per_day !== undefined ? Number(working_hours_per_day) : null,
          Array.isArray(available_working_days) ? available_working_days.join(',') : available_working_days ?? null,
          transport_charge !== undefined ? Number(transport_charge) : null,
          max_travel_distance_km !== undefined ? Number(max_travel_distance_km) : null,
          bio ?? null,
          privacy_show_mobile ?? null,
          whatsapp_consent ?? null,
          emergency_contact ?? null,
          req.user!.userId,
        ]
      );
      const workerId = wpRes.rows[0]?.id;

      if (workerId && Array.isArray(skill_ids)) {
        await client.query(`DELETE FROM worker_skills WHERE worker_id = $1`, [workerId]);
        for (const sid of skill_ids) {
          await client.query(
            `INSERT INTO worker_skills (worker_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [workerId, Number(sid)]
          );
        }
      }
    });

    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/workers/me/earnings', requireAuth(['worker']), async (req: AuthedRequest, res) => {
  try {
    const report = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const wpRes = await client.query<{ id: number }>('SELECT id FROM worker_profiles WHERE user_id = $1', [
        req.user!.userId,
      ]);
      const workerId = wpRes.rows[0]?.id;
      if (!workerId) return { totalEarned: 0, pendingAmount: 0, jobs: [] };

      const rows = await client.query(
        `SELECT
           b.id, b.booking_code, b.work_type_label, b.work_village,
           b.start_date::text AS start_date, b.end_date::text AS end_date,
           b.num_days, b.total_amount, b.status,
           p.method AS payment_method, p.status AS payment_status, p.paid_at,
           fu.full_name AS farmer_name
         FROM bookings b
         JOIN farmer_profiles fp ON fp.id = b.farmer_id
         JOIN users fu ON fu.id = fp.user_id
         LEFT JOIN payments p ON p.booking_id = b.id
         WHERE b.worker_id = $1 AND b.status IN ('confirmed', 'in_progress', 'completed')
         ORDER BY b.start_date DESC`,
        [workerId]
      );

      let totalEarned = 0;
      let pendingAmount = 0;
      const jobs = rows.rows.map((r) => {
        const amt = Number(r.total_amount);
        if (r.status === 'completed' || r.payment_status === 'paid') totalEarned += amt;
        else pendingAmount += amt;
        return {
          ...r,
          start_date: normalizeDateStr(r.start_date),
          end_date: normalizeDateStr(r.end_date),
          total_amount: amt,
        };
      });

      return { totalEarned, pendingAmount, jobs };
    });

    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/workers/:id', async (req: AuthedRequest, res) => {
  try {
    const workerId = Number(req.params.id);
    if (Number.isNaN(workerId)) return res.status(400).json({ error: 'Invalid worker ID' });

    const detail = await withDbContext({ bypassRls: true }, async (client) => {
      const wRes = await client.query(
        `SELECT wp.*, u.full_name, u.mobile, u.email, u.profile_photo_url, u.status AS user_status, u.is_demo
         FROM worker_profiles wp
         JOIN users u ON u.id = wp.user_id
         WHERE wp.id = $1`,
        [workerId]
      );
      const worker = wRes.rows[0];
      if (!worker) return null;

      const sRes = await client.query(
        `SELECT ag.* FROM agricultural_skills ag
         JOIN worker_skills ws ON ws.skill_id = ag.id
         WHERE ws.worker_id = $1 AND ag.is_active = true`,
        [workerId]
      );

      const avRes = await client.query(
        `SELECT date::text AS date, status, note
         FROM worker_availability
         WHERE worker_id = $1 AND date >= (CURRENT_DATE - INTERVAL '7 days')
         ORDER BY date ASC`,
        [workerId]
      );

      const revRes = await client.query(
        `SELECT r.*, fu.full_name AS farmer_name, fp.village AS farmer_village
         FROM reviews r
         JOIN farmer_profiles fp ON fp.id = r.farmer_id
         JOIN users fu ON fu.id = fp.user_id
         WHERE r.worker_id = $1
         ORDER BY r.created_at DESC`,
        [workerId]
      );

      // Privacy protection: only reveal mobile if privacy_show_mobile is true OR requester is admin/self/booked farmer
      let showMobile = Boolean(worker.privacy_show_mobile);
      if (!showMobile && req.user) {
        if (req.user.role === 'admin' || req.user.userId === worker.user_id) {
          showMobile = true;
        } else if (req.user.role === 'farmer') {
          const bCheck = await client.query(
            `SELECT 1 FROM bookings b
             JOIN farmer_profiles fp ON fp.id = b.farmer_id
             WHERE b.worker_id = $1 AND fp.user_id = $2 AND b.status IN ('confirmed','in_progress','completed')
             LIMIT 1`,
            [workerId, req.user.userId]
          );
          if (bCheck.rows.length > 0) showMobile = true;
        }
      }

      return {
        worker: {
          ...worker,
          mobile: showMobile ? worker.mobile : null,
          daily_wage: Number(worker.daily_wage),
          hourly_wage: worker.hourly_wage ? Number(worker.hourly_wage) : null,
          transport_charge: Number(worker.transport_charge),
          rating_avg: Number(worker.rating_avg),
          skills: sRes.rows,
        },
        availability: avRes.rows.map((a) => ({ ...a, date: normalizeDateStr(a.date) })),
        reviews: revRes.rows,
      };
    });

    if (!detail) return res.status(404).json({ error: 'Worker not found' });
    res.json(detail);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
