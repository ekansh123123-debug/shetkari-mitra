import { Router } from 'express';
import { withDbContext } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';

const router = Router();

router.put('/farmers/me/profile', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const {
      full_name,
      email,
      profile_photo_url,
      village,
      taluka,
      district,
      state,
      latitude,
      longitude,
      farm_size_acres,
      primary_crops,
      emergency_contact,
      privacy_show_mobile,
    } = req.body;

    await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      await client.query(
        `UPDATE users
         SET full_name = COALESCE($1, full_name),
             email = COALESCE($2, email),
             profile_photo_url = COALESCE($3, profile_photo_url),
             updated_at = NOW()
         WHERE id = $4`,
        [full_name?.trim() || null, email?.trim() || null, profile_photo_url ?? null, req.user!.userId]
      );

      await client.query(
        `UPDATE farmer_profiles
         SET village = COALESCE($1, village),
             taluka = COALESCE($2, taluka),
             district = COALESCE($3, district),
             state = COALESCE($4, state),
             latitude = COALESCE($5, latitude),
             longitude = COALESCE($6, longitude),
             farm_size_acres = COALESCE($7, farm_size_acres),
             primary_crops = COALESCE($8, primary_crops),
             emergency_contact = COALESCE($9, emergency_contact),
             privacy_show_mobile = COALESCE($10, privacy_show_mobile),
             updated_at = NOW()
         WHERE user_id = $11`,
        [
          village?.trim() || null,
          taluka?.trim() ?? null,
          district?.trim() || null,
          state?.trim() || null,
          latitude !== undefined ? Number(latitude) : null,
          longitude !== undefined ? Number(longitude) : null,
          farm_size_acres !== undefined ? Number(farm_size_acres) : null,
          primary_crops ?? null,
          emergency_contact ?? null,
          privacy_show_mobile ?? null,
          req.user!.userId,
        ]
      );
    });

    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/farmers/me/favourites', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const rows = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const fpRes = await client.query<{ id: number }>('SELECT id FROM farmer_profiles WHERE user_id = $1', [
        req.user!.userId,
      ]);
      const farmerId = fpRes.rows[0]?.id;
      if (!farmerId) return [];

      const favRes = await client.query(
        `SELECT wp.*, u.full_name, u.profile_photo_url, u.mobile
         FROM favourite_workers fw
         JOIN worker_profiles wp ON wp.id = fw.worker_id
         JOIN users u ON u.id = wp.user_id
         WHERE fw.farmer_id = $1
         ORDER BY fw.created_at DESC`,
        [farmerId]
      );
      return favRes.rows.map((w) => ({
        ...w,
        mobile: w.privacy_show_mobile ? w.mobile : null,
        daily_wage: Number(w.daily_wage),
        transport_charge: Number(w.transport_charge),
        rating_avg: Number(w.rating_avg),
      }));
    });
    res.json({ favourites: rows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/farmers/me/favourites/:workerId', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const workerId = Number(req.params.workerId);
    const result = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const fpRes = await client.query<{ id: number }>('SELECT id FROM farmer_profiles WHERE user_id = $1', [
        req.user!.userId,
      ]);
      const farmerId = fpRes.rows[0]?.id;
      if (!farmerId) throw Object.assign(new Error('Farmer profile not found'), { statusCode: 404 });

      const existing = await client.query(
        `SELECT id FROM favourite_workers WHERE farmer_id = $1 AND worker_id = $2`,
        [farmerId, workerId]
      );
      if (existing.rows.length > 0) {
        await client.query(`DELETE FROM favourite_workers WHERE farmer_id = $1 AND worker_id = $2`, [
          farmerId,
          workerId,
        ]);
        return { favourited: false };
      } else {
        await client.query(`INSERT INTO favourite_workers (farmer_id, worker_id) VALUES ($1, $2)`, [
          farmerId,
          workerId,
        ]);
        return { favourited: true };
      }
    });
    res.json(result);
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

router.get('/farmers/me/expenses', requireAuth(['farmer']), async (req: AuthedRequest, res) => {
  try {
    const summary = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const fpRes = await client.query<{ id: number }>('SELECT id FROM farmer_profiles WHERE user_id = $1', [
        req.user!.userId,
      ]);
      const farmerId = fpRes.rows[0]?.id;
      if (!farmerId) return { totalSpent: 0, upcomingCommitted: 0, breakdown: [] };

      const bRes = await client.query(
        `SELECT b.id, b.booking_code, b.work_type_label, b.total_amount, b.status, b.start_date::text AS start_date,
                wu.full_name AS worker_name, p.status AS payment_status, p.method AS payment_method
         FROM bookings b
         JOIN worker_profiles wp ON wp.id = b.worker_id
         JOIN users wu ON wu.id = wp.user_id
         LEFT JOIN payments p ON p.booking_id = b.id
         WHERE b.farmer_id = $1 AND b.status NOT IN ('rejected', 'cancelled')
         ORDER BY b.start_date DESC`,
        [farmerId]
      );

      let totalSpent = 0;
      let upcomingCommitted = 0;
      for (const row of bRes.rows) {
        const amt = Number(row.total_amount);
        if (row.status === 'completed' || row.payment_status === 'paid') totalSpent += amt;
        else upcomingCommitted += amt;
      }

      return { totalSpent, upcomingCommitted, breakdown: bRes.rows };
    });
    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
