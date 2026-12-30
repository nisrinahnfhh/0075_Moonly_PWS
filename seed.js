require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize, User, Cycle, CustomSymptom, DailyLog, Reminder
} = require('./models');

// REQ-SYM-11: gejala bawaan, satu untuk semua pengguna
async function seedGejalaBawaan() {
  const hasil = [];
  for (const name of ['Kram', 'Jerawat', 'Sakit kepala']) {
    const [row] = await CustomSymptom.findOrCreate({
      where: { name, is_default: true },
      defaults: { user_id: null }
    });
    hasil.push(row);
  }
  return hasil;
}

async function seed() {
  await sequelize.sync();
  const [kram, jerawat, pusing] = await seedGejalaBawaan();

  const sudahAda = await User.count({ where: { email: 'nana@moonly.com' } });
  if (sudahAda) {
    console.log('Data contoh sudah ada, seed dilewati.');
    return;
  }

  const hash = await bcrypt.hash('password123', 10);

  // 3 users
  const nana = await User.create({
    name: 'Nana', email: 'nana@moonly.com', password_hash: hash,
    birth_date: '2004-05-10', avg_cycle_length: 28, avg_period_length: 6
  });
  await User.create({
    name: 'Salsa', email: 'salsa@moonly.com', password_hash: hash,
    birth_date: '2003-08-21', avg_cycle_length: 30, avg_period_length: 5
  });
  await User.create({
    name: 'Dinda', email: 'dinda@moonly.com', password_hash: hash,
    birth_date: '2005-01-15', avg_cycle_length: 28, avg_period_length: 5
  });

  // 3 cycles (milik Nana, jarak 28 hari)
  await Cycle.create({
    user_id: nana.id, start_date: '2026-09-02', end_date: '2026-09-07',
    flow_intensity: 'Sedang', notes: 'Siklus normal'
  });
  await Cycle.create({
    user_id: nana.id, start_date: '2026-09-30', end_date: '2026-10-05',
    flow_intensity: 'Banyak', notes: 'Hari kedua agak nyeri'
  });
  const c3 = await Cycle.create({
    user_id: nana.id, start_date: '2026-10-28', end_date: '2026-11-02',
    flow_intensity: 'Sedang', notes: null
  });

  // 3 daily_logs
  const l1 = await DailyLog.create({
    user_id: nana.id, cycle_id: c3.id, log_date: '2026-10-29',
    mood: 'Biasa', pain_level: 6, cramp: true, notes: 'Kram di perut bawah'
  });
  const l2 = await DailyLog.create({
    user_id: nana.id, cycle_id: c3.id, log_date: '2026-10-30',
    mood: 'Sedih', pain_level: 4, cramp: false, notes: 'Mudah lelah'
  });
  const l3 = await DailyLog.create({
    user_id: nana.id, cycle_id: c3.id, log_date: '2026-11-01',
    mood: 'Senang', pain_level: 1, cramp: false, notes: 'Sudah membaik'
  });

  // 3 relasi log_symptom
  await l1.setSymptoms([kram.id]);
  await l2.setSymptoms([pusing.id]);
  await l3.setSymptoms([jerawat.id]);

  // 3 reminders
  await Reminder.create({
    user_id: nana.id, title: 'Perkiraan haid berikutnya', type: 'haid',
    remind_at: new Date('2026-11-25T08:00:00+07:00'), is_active: true
  });
  await Reminder.create({
    user_id: nana.id, title: 'Masa subur', type: 'masa_subur',
    remind_at: new Date('2026-11-10T08:00:00+07:00'), is_active: true
  });
  await Reminder.create({
    user_id: nana.id, title: 'Catat log harian', type: 'log_harian',
    remind_at: new Date('2026-12-20T20:00:00+07:00'), is_active: false
  });

  console.log('Seed selesai.');
}

seed()
  .catch((e) => console.error('Seed gagal:', e))
  .finally(() => sequelize.close());