import { Router } from 'express';
import { withDbContext } from '../db.js';
import {
  clearAuthCookie,
  hashPassword,
  requireAuth,
  setAuthCookie,
  signAuthToken,
  verifyPassword,
  type AuthedRequest,
} from '../auth.js';

const router = Router();

async function loadFullUser(userId: number) {
  return withDbContext({ bypassRls: true }, async (client) => {
    const uRes = await client.query(
      `SELECT id, full_name, mobile, email, role, status, preferred_language, profile_photo_url, is_demo, created_at
       FROM users WHERE id = $1`,
      [userId]
    );
    const user = uRes.rows[0];
    if (!user) return null;

    let farmerProfile = null;
    let workerProfile = null;

    if (user.role === 'farmer') {
      const fpRes = await client.query('SELECT * FROM farmer_profiles WHERE user_id = $1', [userId]);
      farmerProfile = fpRes.rows[0] || null;
    } else if (user.role === 'worker') {
      const wpRes = await client.query('SELECT * FROM worker_profiles WHERE user_id = $1', [userId]);
      workerProfile = wpRes.rows[0] || null;
      if (workerProfile) {
        const sRes = await client.query(
          `SELECT ag.* FROM agricultural_skills ag
           JOIN worker_skills ws ON ws.skill_id = ag.id
           WHERE ws.worker_id = $1`,
          [workerProfile.id]
        );
        workerProfile.skills = sRes.rows;
      }
    }

    return { user, farmerProfile, workerProfile };
  });
}

router.post('/register/farmer', async (req, res) => {
  try {
    const {
      full_name,
      mobile,
      email,
      password,
      village,
      taluka = '',
      district,
      state = 'Maharashtra',
      profile_photo_url = '',
      latitude = 18.1512,
      longitude = 74.5777,
      preferred_language = 'mr',
    } = req.body;

    if (!full_name?.trim() || !mobile?.trim() || !password || !village?.trim() || !district?.trim()) {
      return res.status(400).json({ error: 'Required farmer registration fields are missing' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const cleanMobile = String(mobile).replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
    }

    const cleanEmail = email?.trim() ? String(email).trim().toLowerCase() : null;
    const passwordHash = hashPassword(String(password));

    const createdUserId = await withDbContext({ bypassRls: true }, async (client) => {
      const dup = await client.query(
        `SELECT id FROM users WHERE mobile = $1 OR ($2::text IS NOT NULL AND email = $2)`,
        [cleanMobile, cleanEmail]
      );
      if (dup.rows.length > 0) {
        throw Object.assign(new Error('Mobile number or email is already registered'), { statusCode: 409 });
      }

      const uRes = await client.query<{ id: number }>(
        `INSERT INTO users (full_name, mobile, email, password_hash, role, status, preferred_language, profile_photo_url)
         VALUES ($1, $2, $3, $4, 'farmer', 'active', $5, $6) RETURNING id`,
        [full_name.trim(), cleanMobile, cleanEmail, passwordHash, preferred_language, profile_photo_url]
      );
      const userId = uRes.rows[0].id;

      await client.query(
        `INSERT INTO farmer_profiles (user_id, village, taluka, district, state, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, village.trim(), taluka.trim(), district.trim(), state.trim(), Number(latitude) || 18.1512, Number(longitude) || 74.5777]
      );
      return userId;
    });

    const token = signAuthToken({ userId: createdUserId, role: 'farmer', mobile: cleanMobile });
    setAuthCookie(res, token);
    const full = await loadFullUser(createdUserId);
    return res.status(201).json({ ...full, token });
  } catch (err: any) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'Registration failed' });
  }
});

router.post('/register/worker', async (req, res) => {
  try {
    const {
      full_name,
      mobile,
      email,
      password,
      village,
      current_location = '',
      taluka = '',
      district,
      state = 'Maharashtra',
      profile_photo_url = '',
      gender = '',
      age = null,
      experience_years = 1,
      skill_ids = [],
      daily_wage = 500,
      hourly_wage = null,
      working_hours_per_day = 8,
      available_working_days = 'Mon,Tue,Wed,Thu,Fri,Sat',
      transport_charge = 100,
      max_travel_distance_km = 25,
      bio = '',
      latitude = 18.1512,
      longitude = 74.5777,
      preferred_language = 'mr',
    } = req.body;

    if (!full_name?.trim() || !mobile?.trim() || !password || !village?.trim() || !district?.trim()) {
      return res.status(400).json({ error: 'Required worker registration fields are missing' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const cleanMobile = String(mobile).replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
    }

    const cleanEmail = email?.trim() ? String(email).trim().toLowerCase() : null;
    const passwordHash = hashPassword(String(password));

    const createdUserId = await withDbContext({ bypassRls: true }, async (client) => {
      const dup = await client.query(
        `SELECT id FROM users WHERE mobile = $1 OR ($2::text IS NOT NULL AND email = $2)`,
        [cleanMobile, cleanEmail]
      );
      if (dup.rows.length > 0) {
        throw Object.assign(new Error('Mobile number or email is already registered'), { statusCode: 409 });
      }

      const uRes = await client.query<{ id: number }>(
        `INSERT INTO users (full_name, mobile, email, password_hash, role, status, preferred_language, profile_photo_url)
         VALUES ($1, $2, $3, $4, 'worker', 'active', $5, $6) RETURNING id`,
        [full_name.trim(), cleanMobile, cleanEmail, passwordHash, preferred_language, profile_photo_url]
      );
      const userId = uRes.rows[0].id;

      const wpRes = await client.query<{ id: number }>(
        `INSERT INTO worker_profiles (
           user_id, village, current_location, taluka, district, state,
           latitude, longitude, gender, age, experience_years, daily_wage, hourly_wage,
           working_hours_per_day, available_working_days, transport_charge, max_travel_distance_km, bio
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING id`,
        [
          userId,
          village.trim(),
          current_location.trim() || village.trim(),
          taluka.trim(),
          district.trim(),
          state.trim(),
          Number(latitude) || 18.1512,
          Number(longitude) || 74.5777,
          gender,
          age ? Number(age) : null,
          Number(experience_years) || 1,
          Number(daily_wage) || 500,
          hourly_wage ? Number(hourly_wage) : null,
          Number(working_hours_per_day) || 8,
          Array.isArray(available_working_days) ? available_working_days.join(',') : String(available_working_days),
          Number(transport_charge) || 0,
          Number(max_travel_distance_km) || 25,
          bio.trim(),
        ]
      );
      const workerId = wpRes.rows[0].id;

      if (Array.isArray(skill_ids)) {
        for (const sid of skill_ids) {
          await client.query(
            `INSERT INTO worker_skills (worker_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [workerId, Number(sid)]
          );
        }
      }

      return userId;
    });

    const token = signAuthToken({ userId: createdUserId, role: 'worker', mobile: cleanMobile });
    setAuthCookie(res, token);
    const full = await loadFullUser(createdUserId);
    return res.status(201).json({ ...full, token });
  } catch (err: any) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'Worker registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier?.trim() || !password) {
      return res.status(400).json({ error: 'Mobile/Email and password are required' });
    }

    const raw = String(identifier).trim();
    const digits = raw.replace(/\D/g, '').slice(-10);

    const found = await withDbContext({ bypassRls: true }, async (client) => {
      const r = await client.query<{
        id: number;
        mobile: string;
        role: 'farmer' | 'worker' | 'admin';
        status: string;
        password_hash: string;
      }>(
        `SELECT id, mobile, role, status, password_hash
         FROM users
         WHERE LOWER(email) = LOWER($1) OR mobile = $1 OR ($2 <> '' AND mobile = $2)
         LIMIT 1`,
        [raw, digits]
      );
      return r.rows[0] || null;
    });

    if (!found || !verifyPassword(String(password), found.password_hash)) {
      return res.status(401).json({ error: 'Invalid mobile/email or password' });
    }

    if (found.status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by Admin. Please contact Support.' });
    }

    const token = signAuthToken({ userId: found.id, role: found.role, mobile: found.mobile });
    setAuthCookie(res, token);
    const full = await loadFullUser(found.id);
    return res.json({ ...full, token });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', async (req: AuthedRequest, res) => {
  if (!req.user) {
    return res.json({ user: null, farmerProfile: null, workerProfile: null });
  }
  const full = await loadFullUser(req.user.userId);
  if (!full) {
    clearAuthCookie(res);
    return res.json({ user: null, farmerProfile: null, workerProfile: null });
  }
  return res.json(full);
});

router.patch('/language', requireAuth(), async (req: AuthedRequest, res) => {
  const { language } = req.body;
  if (!['mr', 'hi', 'en'].includes(language)) {
    return res.status(400).json({ error: 'Unsupported language' });
  }
  await withDbContext({ userId: req.user!.userId, role: req.user!.role }, async (client) => {
    await client.query(`UPDATE users SET preferred_language = $1, updated_at = NOW() WHERE id = $2`, [
      language,
      req.user!.userId,
    ]);
  });
  return res.json({ ok: true, language });
});

export default router;
