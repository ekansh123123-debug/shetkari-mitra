import { Router } from 'express';
import { withDbContext } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';

const router = Router();

router.get('/notifications', requireAuth(), async (req: AuthedRequest, res) => {
  try {
    const data = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const nRes = await client.query(
        `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 40`,
        [req.user!.userId]
      );
      const unreadCount = nRes.rows.filter((n) => !n.is_read).length;
      return { notifications: nRes.rows, unreadCount };
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/notifications/read-all', requireAuth(), async (req: AuthedRequest, res) => {
  await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
    await client.query(`UPDATE notifications SET is_read = true WHERE user_id = $1`, [req.user!.userId]);
  });
  res.json({ ok: true });
});

router.patch('/notifications/:id/read', requireAuth(), async (req: AuthedRequest, res) => {
  await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
    await client.query(`UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2`, [
      Number(req.params.id),
      req.user!.userId,
    ]);
  });
  res.json({ ok: true });
});

router.get('/complaints', requireAuth(), async (req: AuthedRequest, res) => {
  try {
    const rows = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const r = await client.query(
        `SELECT c.*, ru.full_name AS reported_user_name
         FROM complaints c
         LEFT JOIN users ru ON ru.id = c.reported_user_id
         WHERE c.reporter_id = $1
         ORDER BY c.created_at DESC`,
        [req.user!.userId]
      );
      return r.rows;
    });
    res.json({ complaints: rows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/complaints', requireAuth(), async (req: AuthedRequest, res) => {
  try {
    const { reportedUserId = null, bookingId = null, category = 'other', subject, description } = req.body;
    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Subject and description are required' });
    }
    const created = await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
      const r = await client.query(
        `INSERT INTO complaints (reporter_id, reported_user_id, booking_id, category, subject, description)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [
          req.user!.userId,
          reportedUserId ? Number(reportedUserId) : null,
          bookingId ? Number(bookingId) : null,
          category,
          subject.trim(),
          description.trim(),
        ]
      );
      return r.rows[0];
    });
    res.status(201).json({ complaint: created });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Weather cache (30 min TTL)
const weatherCache = new Map<string, { ts: number; data: any }>();

router.get('/weather', async (req, res) => {
  const lat = Number(req.query.lat) || 18.1512;
  const lng = Number(req.query.lng) || 74.5777;
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 30 * 60 * 1000) {
    return res.json(cached.data);
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Asia%2FKolkata&forecast_days=4`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!resp.ok) throw new Error('Weather API unavailable');
    const json: any = await resp.json();
    const payload = {
      source: 'open-meteo',
      current: {
        temperature: Math.round(json.current?.temperature_2m ?? 28),
        humidity: Math.round(json.current?.relative_humidity_2m ?? 45),
        windSpeed: Math.round(json.current?.wind_speed_10m ?? 11),
        weatherCode: json.current?.weather_code ?? 1,
      },
      daily: (json.daily?.time || []).map((t: string, idx: number) => ({
        date: t,
        tempMax: Math.round(json.daily.temperature_2m_max[idx]),
        tempMin: Math.round(json.daily.temperature_2m_min[idx]),
        rainChance: json.daily.precipitation_probability_max?.[idx] ?? 10,
        weatherCode: json.daily.weather_code?.[idx] ?? 1,
      })),
    };
    weatherCache.set(cacheKey, { ts: Date.now(), data: payload });
    res.json(payload);
  } catch {
    // Reliable fallback if environment blocks external HTTP
    const today = new Date();
    const fallback = {
      source: 'fallback',
      current: { temperature: 29, humidity: 48, windSpeed: 12, weatherCode: 1 },
      daily: [0, 1, 2, 3].map((offset) => {
        const d = new Date(today);
        d.setDate(d.getDate() + offset);
        return {
          date: d.toISOString().slice(0, 10),
          tempMax: 31 - (offset % 2),
          tempMin: 18 + (offset % 2),
          rainChance: offset === 2 ? 25 : 10,
          weatherCode: offset === 2 ? 2 : 0,
        };
      }),
    };
    res.json(fallback);
  }
});

router.get('/settings/public', async (_req, res) => {
  try {
    const config = await withDbContext({ bypassRls: true }, async (client) => {
      const r = await client.query(`SELECT value_json FROM app_settings WHERE key = 'site_config'`);
      return r.rows[0]?.value_json || {};
    });
    res.json({ config });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
