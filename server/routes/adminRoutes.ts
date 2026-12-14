import { Router } from 'express';
import { withDbContext } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { normalizeDateStr } from '../utils.js';

const router = Router();
router.use(requireAuth(['admin']));

router.get('/overview', async (req: AuthedRequest, res) => {
  try {
    const data = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
      const counts = await client.query(`
        SELECT
          (SELECT COUNT(*) FROM users WHERE role = 'farmer')::int AS total_farmers,
          (SELECT COUNT(*) FROM users WHERE role = 'worker')::int AS total_workers,
          (SELECT COUNT(*) FROM worker_profiles WHERE is_verified = true)::int AS verified_workers,
          (SELECT COUNT(*) FROM bookings)::int AS total_bookings,
          (SELECT COUNT(*) FROM bookings WHERE status = 'completed')::int AS completed_bookings,
          (SELECT COUNT(*) FROM bookings WHERE status = 'cancelled')::int AS cancelled_bookings,
          (SELECT COUNT(*) FROM bookings WHERE status = 'pending')::int AS pending_bookings,
          (SELECT COUNT(*) FROM complaints WHERE status IN ('open', 'investigating'))::int AS open_complaints,
          (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE status NOT IN ('rejected', 'cancelled'))::numeric AS total_volume
      `);

      const byStatus = await client.query(`
        SELECT status, COUNT(*)::int AS count
        FROM bookings
        GROUP BY status
        ORDER BY count DESC
      `);

      const bySkill = await client.query(`
        SELECT COALESCE(ag.name_en, b.work_type_label) AS label,
               COALESCE(ag.name_mr, b.work_type_label) AS label_mr,
               COUNT(*)::int AS count,
               COALESCE(SUM(b.total_amount), 0)::numeric AS amount
        FROM bookings b
        LEFT JOIN agricultural_skills ag ON ag.id = b.skill_id
        GROUP BY COALESCE(ag.name_en, b.work_type_label), COALESCE(ag.name_mr, b.work_type_label)
        ORDER BY count DESC
        LIMIT 8
      `);

      return {
        stats: counts.rows[0],
        byStatus: byStatus.rows,
        bySkill: bySkill.rows.map((r) => ({ ...r, amount: Number(r.amount) })),
      };
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/users', async (req: AuthedRequest, res) => {
  try {
    const users = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
      const farmers = await client.query(`
        SELECT u.id, u.full_name, u.mobile, u.email, u.role, u.status, u.is_demo, u.created_at,
               fp.id AS profile_id, fp.village, fp.taluka, fp.district, fp.state, fp.farm_size_acres
        FROM users u
        JOIN farmer_profiles fp ON fp.user_id = u.id
        ORDER BY u.created_at DESC
      `);
      const workers = await client.query(`
        SELECT u.id, u.full_name, u.mobile, u.email, u.role, u.status, u.is_demo, u.profile_photo_url, u.created_at,
               wp.id AS profile_id, wp.village, wp.taluka, wp.district, wp.state,
               wp.daily_wage, wp.experience_years, wp.is_verified, wp.rating_avg, wp.completed_jobs_count
        FROM users u
        JOIN worker_profiles wp ON wp.user_id = u.id
        ORDER BY u.created_at DESC
      `);
      return { farmers: farmers.rows, workers: workers.rows };
    });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/users/:id/status', async (req: AuthedRequest, res) => {
  try {
    const userId = Number(req.params.id);
    const { status } = req.body;
    if (!['active', 'suspended', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
      await client.query(`UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2 AND role <> 'admin'`, [
        status,
        userId,
      ]);
    });
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/workers/:id/verify', async (req: AuthedRequest, res) => {
  try {
    const workerId = Number(req.params.id);
    const { is_verified } = req.body;
    await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
      await client.query(`UPDATE worker_profiles SET is_verified = $1, updated_at = NOW() WHERE id = $2`, [
        Boolean(is_verified),
        workerId,
      ]);
    });
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/bookings', async (req: AuthedRequest, res) => {
  try {
    const bookings = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
      const r = await client.query(`
        SELECT b.*, b.start_date::text AS start_date, b.end_date::text AS end_date,
               fu.full_name AS farmer_name, wu.full_name AS worker_name,
               p.method AS payment_method, p.status AS payment_status, p.upi_reference
        FROM bookings b
        JOIN farmer_profiles fp ON fp.id = b.farmer_id
        JOIN users fu ON fu.id = fp.user_id
        JOIN worker_profiles wp ON wp.id = b.worker_id
        JOIN users wu ON wu.id = wp.user_id
        LEFT JOIN payments p ON p.booking_id = b.id
        ORDER BY b.created_at DESC
      `);
      return r.rows.map((row) => ({
        ...row,
        start_date: normalizeDateStr(row.start_date),
        end_date: normalizeDateStr(row.end_date),
        total_amount: Number(row.total_amount),
      }));
    });
    res.json({ bookings });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/skills', async (req: AuthedRequest, res) => {
  const rows = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
    const r = await client.query(`SELECT * FROM agricultural_skills ORDER BY id ASC`);
    return r.rows;
  });
  res.json({ skills: rows });
});

router.post('/skills', async (req: AuthedRequest, res) => {
  try {
    const { name_en, name_mr, name_hi, icon_name = 'Plant' } = req.body;
    if (!name_en?.trim() || !name_mr?.trim() || !name_hi?.trim()) {
      return res.status(400).json({ error: 'All three language names are required' });
    }
    const slug = name_en
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    const created = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
      const r = await client.query(
        `INSERT INTO agricultural_skills (slug, name_en, name_mr, name_hi, icon_name)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [slug, name_en.trim(), name_mr.trim(), name_hi.trim(), icon_name]
      );
      return r.rows[0];
    });
    res.status(201).json({ skill: created });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/skills/:id', async (req: AuthedRequest, res) => {
  const { is_active, name_en, name_mr, name_hi } = req.body;
  await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
    await client.query(
      `UPDATE agricultural_skills
       SET is_active = COALESCE($1, is_active),
           name_en = COALESCE($2, name_en),
           name_mr = COALESCE($3, name_mr),
           name_hi = COALESCE($4, name_hi)
       WHERE id = $5`,
      [is_active ?? null, name_en ?? null, name_mr ?? null, name_hi ?? null, Number(req.params.id)]
    );
  });
  res.json({ ok: true });
});

router.get('/complaints', async (req: AuthedRequest, res) => {
  const rows = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
    const r = await client.query(`
      SELECT c.*, rep.full_name AS reporter_name, rep.role AS reporter_role,
             repd.full_name AS reported_user_name
      FROM complaints c
      JOIN users rep ON rep.id = c.reporter_id
      LEFT JOIN users repd ON repd.id = c.reported_user_id
      ORDER BY c.created_at DESC
    `);
    return r.rows;
  });
  res.json({ complaints: rows });
});

router.patch('/complaints/:id', async (req: AuthedRequest, res) => {
  const { status, admin_notes } = req.body;
  await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
    await client.query(
      `UPDATE complaints
       SET status = COALESCE($1, status),
           admin_notes = COALESCE($2, admin_notes),
           updated_at = NOW()
       WHERE id = $3`,
      [status || null, admin_notes ?? null, Number(req.params.id)]
    );
  });
  res.json({ ok: true });
});

router.get('/settings', async (req: AuthedRequest, res) => {
  const config = await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
    const r = await client.query(`SELECT value_json FROM app_settings WHERE key = 'site_config'`);
    return r.rows[0]?.value_json || {};
  });
  res.json({ config });
});

router.put('/settings', async (req: AuthedRequest, res) => {
  const { config } = req.body;
  await withDbContext({ userId: req.user!.userId, role: 'admin' }, async (client) => {
    await client.query(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES ('site_config', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value_json = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(config || {})]
    );
  });
  res.json({ ok: true });
});

export default router;
