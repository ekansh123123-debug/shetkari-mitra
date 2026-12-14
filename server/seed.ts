import { withDbContext } from './db.js';
import { hashPassword } from './auth.js';

function addDaysISO(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export const DEFAULT_SKILLS = [
  { slug: 'planting', name_en: 'Planting', name_mr: 'लागवड', name_hi: 'बुवाई / रोपाई', icon_name: 'Plant' },
  { slug: 'harvesting', name_en: 'Harvesting', name_mr: 'कापणी', name_hi: 'फसल कटाई', icon_name: 'Grains' },
  { slug: 'weeding', name_en: 'Weeding', name_mr: 'खुरपणी', name_hi: 'निराई-गुड़ाई', icon_name: 'Shovel' },
  { slug: 'watering', name_en: 'Watering', name_mr: 'पाणी देणे', name_hi: 'सिंचाई', icon_name: 'Drop' },
  { slug: 'spraying', name_en: 'Spraying', name_mr: 'फवारणी', name_hi: 'छिड़काव', icon_name: 'SprayBottle' },
  { slug: 'ploughing', name_en: 'Ploughing', name_mr: 'नांगरणी', name_hi: 'जुताई', icon_name: 'Tractor' },
  { slug: 'fertilizer', name_en: 'Fertilizer Application', name_mr: 'खत टाकणे', name_hi: 'उर्वरक डालना', icon_name: 'Package' },
  { slug: 'fruit_picking', name_en: 'Fruit Picking', name_mr: 'फळ तोडणी', name_hi: 'फल तुड़ाई', icon_name: 'Orange' },
  { slug: 'vegetable_picking', name_en: 'Vegetable Picking', name_mr: 'भाजीपाला काढणी', name_hi: 'सब्जी तुड़ाई', icon_name: 'Carrot' },
  { slug: 'sugarcane_cutting', name_en: 'Sugarcane Cutting', name_mr: 'ऊस तोडणी', name_hi: 'गन्ना कटाई', icon_name: 'TreeEvergreen' },
  { slug: 'tractor_work', name_en: 'Tractor Work', name_mr: 'ट्रॅक्टर काम', name_hi: 'ट्रैक्टर कार्य', icon_name: 'Tractor' },
  { slug: 'other', name_en: 'Other Agricultural Work', name_mr: 'इतर शेती काम', name_hi: 'अन्य कृषि कार्य', icon_name: 'Wrench' },
];

export async function seedDatabase(): Promise<void> {
  await withDbContext({ bypassRls: true }, async (client) => {
    // 1. Seed Agricultural Skills (always ensure default skills exist)
    for (const skill of DEFAULT_SKILLS) {
      await client.query(
        `INSERT INTO agricultural_skills (slug, name_en, name_mr, name_hi, icon_name, is_active)
         VALUES ($1, $2, $3, $4, $5, true)
         ON CONFLICT (slug) DO NOTHING`,
        [skill.slug, skill.name_en, skill.name_mr, skill.name_hi, skill.icon_name]
      );
    }

    // Seed default app settings
    await client.query(
      `INSERT INTO app_settings (key, value_json)
       VALUES ('site_config', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [
        JSON.stringify({
          helpline: '1800-180-1551',
          supportPhone: '+91 98220 00100',
          supportEmail: 'help@shetkarimitra.in',
          defaultDistrict: 'Pune',
          defaultLat: 18.1512,
          defaultLng: 74.5777,
          weatherCity: 'Baramati, Maharashtra',
          customTranslations: {},
        }),
      ]
    );

    const existingUsers = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM users');
    if (Number(existingUsers.rows[0]?.count || 0) > 0) {
      return;
    }

    const skillRows = await client.query<{ id: number; slug: string }>('SELECT id, slug FROM agricultural_skills');
    const skillBySlug = new Map(skillRows.rows.map((s) => [s.slug, s.id]));

    // 2. Seed Admin Account
    const adminPass = hashPassword('Admin@123');
    await client.query(
      `INSERT INTO users (full_name, mobile, email, password_hash, role, status, preferred_language, is_demo)
       VALUES ($1, $2, $3, $4, 'admin', 'active', 'mr', true)`,
      ['Shetkari Mitra Admin', '9000000000', 'admin@shetkarimitra.in', adminPass]
    );

    // 3. Seed Demo Farmers
    const farmerPass = hashPassword('Farmer@123');
    const demoFarmers = [
      {
        full_name: 'रमेश पाटील (Ramesh Patil)',
        mobile: '9822111111',
        email: 'ramesh@demo.in',
        village: 'माळेगाव (Malegaon)',
        taluka: 'बारामती (Baramati)',
        district: 'पुणे (Pune)',
        state: 'Maharashtra',
        lat: 18.1498,
        lng: 74.5042,
        crops: 'ऊस, कांदा, गहू (Sugarcane, Onion, Wheat)',
        farm_size: 6.5,
        lang: 'mr',
      },
      {
        full_name: 'सुनीता देशमुख (Sunita Deshmukh)',
        mobile: '9822222222',
        email: 'sunita@demo.in',
        village: 'पिंपळगाव बसवंत (Pimpalgaon)',
        taluka: 'निफाड (Niphad)',
        district: 'नाशिक (Nashik)',
        state: 'Maharashtra',
        lat: 20.1681,
        lng: 73.9895,
        crops: 'द्राक्षे, टोमॅटो, कांदा (Grapes, Tomato, Onion)',
        farm_size: 4.0,
        lang: 'mr',
      },
      {
        full_name: 'महेश जाधव (Mahesh Jadhav)',
        mobile: '9822333333',
        email: 'mahesh@demo.in',
        village: 'शिरोळ (Shirol)',
        taluka: 'शिरोळ (Shirol)',
        district: 'कोल्हापूर (Kolhapur)',
        state: 'Maharashtra',
        lat: 16.7364,
        lng: 74.6075,
        crops: 'ऊस, सोयाबीन (Sugarcane, Soybean)',
        farm_size: 8.0,
        lang: 'hi',
      },
    ];

    const farmerIds: number[] = [];
    const farmerUserIds: number[] = [];
    for (const f of demoFarmers) {
      const uRes = await client.query<{ id: number }>(
        `INSERT INTO users (full_name, mobile, email, password_hash, role, status, preferred_language, is_demo)
         VALUES ($1, $2, $3, $4, 'farmer', 'active', $5, true) RETURNING id`,
        [f.full_name, f.mobile, f.email, farmerPass, f.lang]
      );
      const userId = uRes.rows[0].id;
      farmerUserIds.push(userId);
      const fpRes = await client.query<{ id: number }>(
        `INSERT INTO farmer_profiles (user_id, village, taluka, district, state, latitude, longitude, farm_size_acres, primary_crops, emergency_contact)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        [userId, f.village, f.taluka, f.district, f.state, f.lat, f.lng, f.farm_size, f.crops, '1800-180-1551']
      );
      farmerIds.push(fpRes.rows[0].id);
    }

    // 4. Seed Demo Workers
    const workerPass = hashPassword('Worker@123');
    const demoWorkers = [
      {
        full_name: 'बाळासाहेब शिंदे (Balasaheb Shinde)',
        mobile: '9765111111',
        email: 'balasaheb@demo.in',
        village: 'सुपा (Supa)',
        current_location: 'सुपा चौक, बारामती परिसर',
        taluka: 'बारामती (Baramati)',
        district: 'पुणे (Pune)',
        state: 'Maharashtra',
        lat: 18.2102,
        lng: 74.4925,
        gender: 'Male',
        age: 34,
        exp: 10,
        daily_wage: 500,
        hourly_wage: 70,
        hours: 8,
        transport: 150,
        max_dist: 30,
        bio: 'ऊस तोडणी, लागवड आणि नांगरणीचा १० वर्षांचा अनुभव. वेळेवर काम पूर्ण करण्याची हमी.',
        verified: true,
        skills: ['planting', 'sugarcane_cutting', 'ploughing', 'harvesting'],
      },
      {
        full_name: 'कविता काळे (Kavita Kale)',
        mobile: '9765222222',
        email: 'kavita@demo.in',
        village: 'पणदरे (Pandare)',
        current_location: 'पणदरे गाव, बारामती',
        taluka: 'बारामती (Baramati)',
        district: 'पुणे (Pune)',
        state: 'Maharashtra',
        lat: 18.1286,
        lng: 74.4564,
        gender: 'Female',
        age: 29,
        exp: 7,
        daily_wage: 450,
        hourly_wage: 60,
        hours: 8,
        transport: 100,
        max_dist: 20,
        bio: 'खुरपणी, भाजीपाला काढणी आणि फळ तोडणी कामात कुशल. महिला मजूर गट उपलब्ध.',
        verified: true,
        skills: ['weeding', 'vegetable_picking', 'fruit_picking', 'planting'],
      },
      {
        full_name: 'संजय मोरे (Sanjay More)',
        mobile: '9765333333',
        email: 'sanjay@demo.in',
        village: 'इंदापूर (Indapur)',
        current_location: 'इंदापूर बस स्थानकाजवळ',
        taluka: 'इंदापूर (Indapur)',
        district: 'पुणे (Pune)',
        state: 'Maharashtra',
        lat: 18.1135,
        lng: 75.0277,
        gender: 'Male',
        age: 38,
        exp: 12,
        daily_wage: 750,
        hourly_wage: 110,
        hours: 9,
        transport: 250,
        max_dist: 45,
        bio: 'ट्रॅक्टर चालक व फवारणी तज्ञ. रोटाव्हेटर, नांगरणी आणि औषध फवारणी काम.',
        verified: true,
        skills: ['tractor_work', 'ploughing', 'spraying', 'fertilizer'],
      },
      {
        full_name: 'अनिता गावडे (Anita Gawade)',
        mobile: '9765444444',
        email: 'anita@demo.in',
        village: 'ओझर (Ozar)',
        current_location: 'ओझर फाटा, निफाड',
        taluka: 'निफाड (Niphad)',
        district: 'नाशिक (Nashik)',
        state: 'Maharashtra',
        lat: 20.0954,
        lng: 73.9277,
        gender: 'Female',
        age: 32,
        exp: 8,
        daily_wage: 480,
        hourly_wage: 65,
        hours: 8,
        transport: 120,
        max_dist: 25,
        bio: 'द्राक्ष बागेची छाटणी, फळ तोडणी आणि टोमॅटो काढणीचा सखोल अनुभव.',
        verified: true,
        skills: ['fruit_picking', 'vegetable_picking', 'weeding', 'watering'],
      },
      {
        full_name: 'विठ्ठल चव्हाण (Vitthal Chavan)',
        mobile: '9765555555',
        email: 'vitthal@demo.in',
        village: 'फलटण (Phaltan)',
        current_location: 'फलटण परिसर',
        taluka: 'फलटण (Phaltan)',
        district: 'सातारा (Satara)',
        state: 'Maharashtra',
        lat: 17.9912,
        lng: 74.4322,
        gender: 'Male',
        age: 41,
        exp: 15,
        daily_wage: 550,
        hourly_wage: 75,
        hours: 8,
        transport: 180,
        max_dist: 35,
        bio: 'ऊस तोडणी, पाणी देणे आणि सर्व प्रकारची शेती कामे अनुभवाने करतो.',
        verified: true,
        skills: ['sugarcane_cutting', 'watering', 'harvesting', 'fertilizer'],
      },
      {
        full_name: 'प्रदीप पवार (Pradeep Pawar)',
        mobile: '9765666666',
        email: 'pradeep@demo.in',
        village: 'राहुरी (Rahuri)',
        current_location: 'राहुरी कृषी विद्यापीठ रोड',
        taluka: 'राहुरी (Rahuri)',
        district: 'अहिल्यानगर (Ahilyanagar)',
        state: 'Maharashtra',
        lat: 19.3924,
        lng: 74.6487,
        gender: 'Male',
        age: 27,
        exp: 5,
        daily_wage: 520,
        hourly_wage: 70,
        hours: 8,
        transport: 150,
        max_dist: 30,
        bio: 'आधुनिक फवारणी पंप व खत व्यवस्थापनाचा अनुभव. पिकांची काळजीपूर्वक हाताळणी.',
        verified: false,
        skills: ['spraying', 'fertilizer', 'watering', 'planting'],
      },
      {
        full_name: 'मंगल भोसले (Mangal Bhosale)',
        mobile: '9765777777',
        email: 'mangal@demo.in',
        village: 'जयसिंगपूर (Jaysingpur)',
        current_location: 'जयसिंगपूर, शिरोळ',
        taluka: 'शिरोळ (Shirol)',
        district: 'कोल्हापूर (Kolhapur)',
        state: 'Maharashtra',
        lat: 16.7745,
        lng: 74.5572,
        gender: 'Female',
        age: 35,
        exp: 9,
        daily_wage: 460,
        hourly_wage: 60,
        hours: 8,
        transport: 100,
        max_dist: 25,
        bio: 'सोयाबीन कापणी, भाजीपाला आणि खुरपणीसाठी विश्वसनीय मजूर.',
        verified: true,
        skills: ['harvesting', 'weeding', 'vegetable_picking', 'other'],
      },
      {
        full_name: 'राजू थोरात (Raju Thorat)',
        mobile: '9765888888',
        email: 'raju@demo.in',
        village: 'करमाळा (Karmala)',
        current_location: 'करमाळा तालुका परिसर',
        taluka: 'करमाळा (Karmala)',
        district: 'सोलापूर (Solapur)',
        state: 'Maharashtra',
        lat: 18.4044,
        lng: 75.1972,
        gender: 'Male',
        age: 31,
        exp: 6,
        daily_wage: 490,
        hourly_wage: 65,
        hours: 8,
        transport: 140,
        max_dist: 30,
        bio: 'फळबाग कापणी, लागवड आणि ठिबक सिंचन दुरुस्ती व पाणी देण्याचे काम.',
        verified: false,
        skills: ['fruit_picking', 'watering', 'planting', 'other'],
      },
    ];

    const workerIds: number[] = [];
    const workerUserIds: number[] = [];

    for (const w of demoWorkers) {
      const uRes = await client.query<{ id: number }>(
        `INSERT INTO users (full_name, mobile, email, password_hash, role, status, preferred_language, is_demo)
         VALUES ($1, $2, $3, $4, 'worker', 'active', 'mr', true) RETURNING id`,
        [w.full_name, w.mobile, w.email, workerPass]
      );
      const userId = uRes.rows[0].id;
      workerUserIds.push(userId);

      const wpRes = await client.query<{ id: number }>(
        `INSERT INTO worker_profiles (
           user_id, village, current_location, taluka, district, state,
           latitude, longitude, gender, age, experience_years, daily_wage, hourly_wage,
           working_hours_per_day, transport_charge, max_travel_distance_km, bio,
           is_verified, privacy_show_mobile, whatsapp_consent, emergency_contact
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,true,true,'1800-180-1551')
         RETURNING id`,
        [
          userId,
          w.village,
          w.current_location,
          w.taluka,
          w.district,
          w.state,
          w.lat,
          w.lng,
          w.gender,
          w.age,
          w.exp,
          w.daily_wage,
          w.hourly_wage,
          w.hours,
          w.transport,
          w.max_dist,
          w.bio,
          w.verified,
        ]
      );
      const workerId = wpRes.rows[0].id;
      workerIds.push(workerId);

      for (const slug of w.skills) {
        const sId = skillBySlug.get(slug);
        if (sId) {
          await client.query(
            `INSERT INTO worker_skills (worker_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [workerId, sId]
          );
        }
      }
    }

    // 5. Seed Realistic Bookings, Availability, Payments, Reviews, Notifications
    const today = new Date();

    // Booking 1: Completed booking with review (Farmer 1 -> Worker 1)
    const b1Start = addDaysISO(today, -10);
    const b1End = addDaysISO(today, -8);
    const b1Res = await client.query<{ id: number }>(
      `INSERT INTO bookings (
         booking_code, farmer_id, worker_id, skill_id, work_type_label, work_location, work_village,
         start_date, end_date, num_days, num_workers, working_hours_per_day,
         daily_wage_snapshot, transport_charge_snapshot, additional_charges, total_amount,
         instructions, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'completed') RETURNING id`,
      [
        'SM-2026-1001',
        farmerIds[0],
        workerIds[0],
        skillBySlug.get('sugarcane_cutting'),
        'ऊस तोडणी / Sugarcane Cutting',
        'माळेगाव शेत गट क्र. १२, बारामती',
        'माळेगाव (Malegaon)',
        b1Start,
        b1End,
        3,
        1,
        8,
        500,
        150,
        0,
        1650,
        'सकाळी ७ वाजता कामावर यावे.',
      ]
    );
    await client.query(
      `INSERT INTO payments (booking_id, amount, method, status, paid_at) VALUES ($1, 1650, 'cash', 'paid', NOW() - INTERVAL '7 days')`,
      [b1Res.rows[0].id]
    );
    await client.query(
      `INSERT INTO reviews (booking_id, farmer_id, worker_id, rating, comment)
       VALUES ($1, $2, $3, 5, 'वेळेवर आणि खूप मेहनतीने काम पूर्ण केले. अतिशय विश्वासू मजूर!')`,
      [b1Res.rows[0].id, farmerIds[0], workerIds[0]]
    );

    // Completed booking 2 (Farmer 2 -> Worker 2)
    const b2Start = addDaysISO(today, -6);
    const b2End = addDaysISO(today, -5);
    const b2Res = await client.query<{ id: number }>(
      `INSERT INTO bookings (
         booking_code, farmer_id, worker_id, skill_id, work_type_label, work_location, work_village,
         start_date, end_date, num_days, num_workers, working_hours_per_day,
         daily_wage_snapshot, transport_charge_snapshot, additional_charges, total_amount,
         instructions, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'completed') RETURNING id`,
      [
        'SM-2026-1002',
        farmerIds[0],
        workerIds[1],
        skillBySlug.get('weeding'),
        'खुरपणी / Weeding',
        'माळेगाव बागायत क्षेत्र, बारामती',
        'माळेगाव (Malegaon)',
        b2Start,
        b2End,
        2,
        1,
        8,
        450,
        100,
        0,
        1000,
        'कांदा रोपांची खुरपणी.',
      ]
    );
    await client.query(
      `INSERT INTO payments (booking_id, amount, method, status, upi_reference, paid_at)
       VALUES ($1, 1000, 'upi', 'paid', 'UPI-DEMO-482910', NOW() - INTERVAL '4 days')`,
      [b2Res.rows[0].id]
    );
    await client.query(
      `INSERT INTO reviews (booking_id, farmer_id, worker_id, rating, comment)
       VALUES ($1, $2, $3, 5, 'खूप स्वच्छ आणि जलद खुरपणी केली.')`,
      [b2Res.rows[0].id, farmerIds[0], workerIds[1]]
    );

    // Completed booking 3 for Worker 4 (Anita)
    const b3Start = addDaysISO(today, -4);
    const b3End = addDaysISO(today, -3);
    const b3Res = await client.query<{ id: number }>(
      `INSERT INTO bookings (
         booking_code, farmer_id, worker_id, skill_id, work_type_label, work_location, work_village,
         start_date, end_date, num_days, num_workers, working_hours_per_day,
         daily_wage_snapshot, transport_charge_snapshot, additional_charges, total_amount,
         instructions, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'completed') RETURNING id`,
      [
        'SM-2026-1003',
        farmerIds[1],
        workerIds[3],
        skillBySlug.get('fruit_picking'),
        'फळ तोडणी / Fruit Picking',
        'पिंपळगाव द्राक्ष बाग',
        'पिंपळगाव (Pimpalgaon)',
        b3Start,
        b3End,
        2,
        1,
        8,
        480,
        120,
        0,
        1080,
        'द्राक्ष तोडणी काम.',
      ]
    );
    await client.query(
      `INSERT INTO payments (booking_id, amount, method, status, paid_at) VALUES ($1, 1080, 'cash', 'paid', NOW() - INTERVAL '2 days')`,
      [b3Res.rows[0].id]
    );
    await client.query(
      `INSERT INTO reviews (booking_id, farmer_id, worker_id, rating, comment)
       VALUES ($1, $2, $3, 4, 'चांगले काम केले, बागेची नीट काळजी घेतली.')`,
      [b3Res.rows[0].id, farmerIds[1], workerIds[3]]
    );

    // Upcoming Confirmed Booking (Farmer 1 -> Worker 1 for days +2 to +4) -> marks dates BOOKED
    const b4Start = addDaysISO(today, 2);
    const b4End = addDaysISO(today, 4);
    const b4Res = await client.query<{ id: number }>(
      `INSERT INTO bookings (
         booking_code, farmer_id, worker_id, skill_id, work_type_label, work_location, work_village,
         start_date, end_date, num_days, num_workers, working_hours_per_day,
         daily_wage_snapshot, transport_charge_snapshot, additional_charges, total_amount,
         instructions, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'confirmed') RETURNING id`,
      [
        'SM-2026-1004',
        farmerIds[0],
        workerIds[0],
        skillBySlug.get('planting'),
        'लागवड / Planting',
        'माळेगाव पूर्व शेत, बारामती',
        'माळेगाव (Malegaon)',
        b4Start,
        b4End,
        3,
        1,
        8,
        500,
        150,
        0,
        1650,
        'नवीन ऊस लागवड.',
      ]
    );
    await client.query(
      `INSERT INTO payments (booking_id, amount, method, status) VALUES ($1, 1650, 'cash', 'pending')`,
      [b4Res.rows[0].id]
    );
    for (let d = 2; d <= 4; d++) {
      await client.query(
        `INSERT INTO worker_availability (worker_id, date, status, booking_id, note)
         VALUES ($1, $2, 'booked', $3, 'Demo confirmed booking')
         ON CONFLICT (worker_id, date) DO UPDATE SET status = 'booked', booking_id = $3`,
        [workerIds[0], addDaysISO(today, d), b4Res.rows[0].id]
      );
    }

    // Worker 1 also marks +7 as personal unavailable (grey)
    await client.query(
      `INSERT INTO worker_availability (worker_id, date, status, note)
       VALUES ($1, $2, 'unavailable', 'वैयक्तिक सुट्टी (Personal leave)')
       ON CONFLICT (worker_id, date) DO NOTHING`,
      [workerIds[0], addDaysISO(today, 7)]
    );

    // Pending Booking (Farmer 2 -> Worker 3 Sanjay More for days +3 to +5)
    const b5Start = addDaysISO(today, 3);
    const b5End = addDaysISO(today, 5);
    const b5Res = await client.query<{ id: number }>(
      `INSERT INTO bookings (
         booking_code, farmer_id, worker_id, skill_id, work_type_label, work_location, work_village,
         start_date, end_date, num_days, num_workers, working_hours_per_day,
         daily_wage_snapshot, transport_charge_snapshot, additional_charges, total_amount,
         instructions, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'pending') RETURNING id`,
      [
        'SM-2026-1005',
        farmerIds[0],
        workerIds[2],
        skillBySlug.get('tractor_work'),
        'ट्रॅक्टर काम / Tractor Work',
        'माळेगाव रोड शेत, बारामती',
        'माळेगाव (Malegaon)',
        b5Start,
        b5End,
        3,
        1,
        9,
        750,
        250,
        0,
        2500,
        'नांगरणी आणि रोटाव्हेटर काम.',
      ]
    );
    await client.query(
      `INSERT INTO payments (booking_id, amount, method, status) VALUES ($1, 2500, 'upi', 'pending')`,
      [b5Res.rows[0].id]
    );
    for (let d = 3; d <= 5; d++) {
      await client.query(
        `INSERT INTO worker_availability (worker_id, date, status, booking_id, note)
         VALUES ($1, $2, 'pending', $3, 'Pending booking request')
         ON CONFLICT (worker_id, date) DO NOTHING`,
        [workerIds[2], addDaysISO(today, d), b5Res.rows[0].id]
      );
    }

    // Recalculate rating_avg, rating_count, completed_jobs_count for all workers
    await client.query(`
      UPDATE worker_profiles wp
      SET
        rating_avg = COALESCE((SELECT ROUND(AVG(r.rating)::numeric, 2) FROM reviews r WHERE r.worker_id = wp.id), 0),
        rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.worker_id = wp.id),
        completed_jobs_count = (SELECT COUNT(*) FROM bookings b WHERE b.worker_id = wp.id AND b.status = 'completed')
    `);

    // Add demo favourite
    await client.query(
      `INSERT INTO favourite_workers (farmer_id, worker_id) VALUES ($1, $2), ($1, $3) ON CONFLICT DO NOTHING`,
      [farmerIds[0], workerIds[0], workerIds[1]]
    );

    // Add demo notification
    await client.query(
      `INSERT INTO notifications (user_id, type, title_mr, title_hi, title_en, message_mr, message_hi, message_en, related_booking_id)
       VALUES
       ($1, 'booking', 'बुकिंग निश्चित झाले', 'बुकिंग पक्की हुई', 'Booking Confirmed',
        'तुमची SM-2026-1004 बुकिंग बाळासाहेब शिंदे यांनी स्वीकारली आहे.',
        'आपकी SM-2026-1004 बुकिंग बालासाहेब शिंदे ने स्वीकार कर ली है।',
        'Your booking SM-2026-1004 has been confirmed by Balasaheb Shinde.', $2),
       ($3, 'booking', 'नवीन कामाची विनंती', 'नया काम अनुरोध', 'New Booking Request',
        'रमेश पाटील यांनी SM-2026-1005 साठी विनंती पाठवली आहे.',
        'रमेश पाटिल ने SM-2026-1005 के लिए अनुरोध भेजा है।',
        'Ramesh Patil sent a booking request SM-2026-1005.', $4)`,
      [farmerUserIds[0], b4Res.rows[0].id, workerUserIds[2], b5Res.rows[0].id]
    );

    // Add one demo complaint for admin dashboard
    await client.query(
      `INSERT INTO complaints (reporter_id, reported_user_id, category, subject, description, status)
       VALUES ($1, $2, 'other', 'डेमो तक्रार: प्रवास भत्त्याबाबत शंका', 'प्रवास अंतर आणि वाहन शुल्काबाबत स्पष्टीकरण हवे आहे (Demo record).', 'open')`,
      [farmerUserIds[0], workerUserIds[5]]
    );
  });
}
