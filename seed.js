require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize, User, Cycle, CustomSymptom, DailyLog, Reminder
} = require('./models');

async function seed() {
  await sequelize.sync();

  const hash = await bcrypt.hash('password123', 10);

  await sequelize.transaction(async (t) => {
    // 3 users
    const [nana] = await User.findOrCreate({
      where: { email: 'nana@moonly.com' },
      defaults: {
        name: 'Nana',
        password_hash: hash,
        birth_date: '2004-05-10',
        avg_cycle_length: 28,
        avg_period_length: 6
      },
      transaction: t
    });

    await User.findOrCreate({
      where: { email: 'salsa@moonly.com' },
      defaults: {
        name: 'Salsa',
        password_hash: hash,
        birth_date: '2003-08-21',
        avg_cycle_length: 30,
        avg_period_length: 5
      },
      transaction: t
    });

    await User.findOrCreate({
      where: { email: 'dinda@moonly.com' },
      defaults: {
        name: 'Dinda',
        password_hash: hash,
        birth_date: '2005-01-15',
        avg_cycle_length: 28,
        avg_period_length: 5
      },
      transaction: t
    });

    // 3 cycles (milik Nana, jarak 28 hari)
    const [c1] = await Cycle.findOrCreate({
      where: { user_id: nana.id, start_date: '2026-09-02' },
      defaults: {
        end_date: '2026-09-07',
        flow_intensity: 'Sedang',
        notes: 'Siklus normal'
      },
      transaction: t
    });

    const [c2] = await Cycle.findOrCreate({
      where: { user_id: nana.id, start_date: '2026-09-30' },
      defaults: {
        end_date: '2026-10-05',
        flow_intensity: 'Banyak',
        notes: 'Hari kedua agak nyeri'
      },
      transaction: t
    });

    const [c3] = await Cycle.findOrCreate({
      where: { user_id: nana.id, start_date: '2026-10-28' },
      defaults: {
        end_date: '2026-11-02',
        flow_intensity: 'Sedang',
        notes: null
      },
      transaction: t
    });

    void c1;
    void c2;

    // 3 custom_symptoms (sesuai unique index [user_id, name])
    const [kram] = await CustomSymptom.findOrCreate({
      where: { user_id: nana.id, name: 'Kram' },
      transaction: t
    });

    const [pusing] = await CustomSymptom.findOrCreate({
      where: { user_id: nana.id, name: 'Sakit kepala' },
      transaction: t
    });

    const [jerawat] = await CustomSymptom.findOrCreate({
      where: { user_id: nana.id, name: 'Jerawat' },
      transaction: t
    });

    // 3 daily_logs (sesuai unique index [user_id, log_date])
    const [l1] = await DailyLog.findOrCreate({
      where: { user_id: nana.id, log_date: '2026-10-29' },
      defaults: {
        cycle_id: c3.id,
        mood: 'Biasa',
        pain_level: 6,
        cramp: true,
        notes: 'Kram di perut bawah'
      },
      transaction: t
    });

    const [l2] = await DailyLog.findOrCreate({
      where: { user_id: nana.id, log_date: '2026-10-30' },
      defaults: {
        cycle_id: c3.id,
        mood: 'Sedih',
        pain_level: 4,
        cramp: false,
        notes: 'Mudah lelah'
      },
      transaction: t
    });

    const [l3] = await DailyLog.findOrCreate({
      where: { user_id: nana.id, log_date: '2026-11-01' },
      defaults: {
        cycle_id: c3.id,
        mood: 'Senang',
        pain_level: 1,
        cramp: false,
        notes: 'Sudah membaik'
      },
      transaction: t
    });

    // 3 relasi log_symptom
    await l1.setSymptoms([kram.id], { transaction: t });
    await l2.setSymptoms([pusing.id], { transaction: t });
    await l3.setSymptoms([jerawat.id], { transaction: t });

    // 3 reminders
    const reminders = [
      {
        title: 'Perkiraan haid berikutnya',
        type: 'haid',
        remind_at: new Date('2026-11-25T08:00:00+07:00'),
        is_active: true
      },
      {
        title: 'Masa subur',
        type: 'masa_subur',
        remind_at: new Date('2026-11-10T08:00:00+07:00'),
        is_active: true
      },
      {
        title: 'Catat log harian',
        type: 'log_harian',
        remind_at: new Date('2026-12-20T20:00:00+07:00'),
        is_active: false
      }
    ];

    for (const r of reminders) {
      await Reminder.findOrCreate({
        where: { user_id: nana.id, title: r.title, type: r.type },
        defaults: {
          remind_at: r.remind_at,
          is_active: r.is_active
        },
        transaction: t
      });
    }
  });

  console.log('Seed selesai: data contoh siap (idempoten).');
}

seed()
  .catch((e) => {
    console.error('Seed gagal:', e);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());