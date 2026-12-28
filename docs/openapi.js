// const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
// const content = (schema) => ({ 'application/json': { schema } });
// const reqBody = (n) => ({ required: true, content: content(ref(n)) });
// const ok = (description, schema) => ({ description, ...(schema ? { content: content(schema) } : {}) });
// const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
// const query = (name, type = 'string') => ({ name, in: 'query', schema: { type } });
// const secure = [{ bearerAuth: [] }];

// const errors = {
//   400: ok('Validasi gagal', ref('Message')),
//   401: ok('Token tidak ada atau tidak valid', ref('Message')),
//   403: ok('Akses ditolak (data milik akun lain)', ref('Message')),
//   404: ok('Data tidak ditemukan', ref('Message')),
//   409: ok('Data sudah ada', ref('Message'))
// };

// function op(tag, summary, { params = [], body, res = {}, secured = true, codes = [] } = {}) {
//   const responses = { ...res };
//   codes.forEach((c) => { responses[c] = errors[c]; });
//   return {
//     tags: [tag],
//     summary,
//     ...(secured ? { security: secure } : {}),
//     ...(params.length ? { parameters: params } : {}),
//     ...(body ? { requestBody: reqBody(body) } : {}),
//     responses
//   };
// }

// const s = { type: 'string' };
// const i = { type: 'integer' };
// const b = { type: 'boolean' };
// const d = { type: 'string', format: 'date' };
// const dt = { type: 'string', format: 'date-time' };
// const obj = (properties, required = []) => ({ type: 'object', properties, ...(required.length ? { required } : {}) });
// const arr = (items) => ({ type: 'array', items });

// const schemas = {
//   Message: obj({ message: s }),
//   RegisterInput: obj({ name: s, email: s, birth_date: d, password: s }, ['name', 'email', 'birth_date', 'password']),
//   LoginInput: obj({ email: s, password: s }, ['email', 'password']),
//   RefreshInput: obj({ refreshToken: s }, ['refreshToken']),
//   Profile: obj({ id: i, name: s, email: s, birth_date: d, avg_cycle_length: i, avg_period_length: i }),
//   LoginResponse: obj({ accessToken: s, refreshToken: s, user: ref('Profile') }),
//   CycleInput: obj({ start_date: d, end_date: d, flow_intensity: s, notes: s }, ['start_date', 'end_date']),
//   Cycle: obj({ id: i, user_id: i, start_date: d, end_date: d, flow_intensity: s, notes: s, period_duration: i, cycle_length: i }),
//   SymptomInput: obj({ name: s }, ['name']),
//   Symptom: obj({ id: i, user_id: i, name: s }),
//   LogInput: obj({
//     log_date: d, mood: s, pain_level: { type: 'integer', minimum: 0, maximum: 10 },
//     cramp: b, notes: s, symptom_ids: arr(i)
//   }, ['log_date']),
//   Log: obj({
//     id: i, user_id: i, cycle_id: i, log_date: d, mood: s, pain_level: i, cramp: b, notes: s,
//     symptoms: arr(obj({ id: i, name: s }))
//   }),
//   ReminderInput: obj({ title: s, type: s, remind_at: dt, is_active: b }, ['title', 'type', 'remind_at', 'is_active']),
//   Reminder: obj({ id: i, user_id: i, title: s, type: s, remind_at: dt, is_active: b }),
//   ProfileInput: obj({ name: s, email: s, birth_date: d, avg_cycle_length: i, avg_period_length: i }, ['name', 'email', 'birth_date']),
//   PasswordInput: obj({ old_password: s, new_password: s }, ['old_password', 'new_password']),
//   Created: obj({ id: i, message: s })
// };

// const crud = (tag, name, input, output, listQuery = []) => ({
//   list: op(tag, `Daftar ${name}`, { params: listQuery, res: { 200: ok('Berhasil', arr(ref(output))) }, codes: [400, 401] }),
//   create: op(tag, `Tambah ${name}`, { body: input, res: { 201: ok('Dibuat', ref('Created')) }, codes: [400, 401] }),
//   get: op(tag, `Detail ${name}`, { params: [idParam], res: { 200: ok('Berhasil', ref(output)) }, codes: [401, 403, 404] }),
//   update: op(tag, `Ubah ${name}`, { params: [idParam], body: input, res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 403, 404] }),
//   remove: op(tag, `Hapus ${name}`, { params: [idParam], res: { 200: ok('Berhasil', ref('Message')) }, codes: [401, 403, 404] })
// });

// const cy = crud('Siklus', 'siklus', 'CycleInput', 'Cycle', [query('month', 'integer'), query('year', 'integer')]);
// const sy = crud('Gejala', 'gejala', 'SymptomInput', 'Symptom', [query('q')]);
// const lg = crud('Log Harian', 'log harian', 'LogInput', 'Log', [query('date'), query('symptom_id', 'integer')]);

// module.exports = {
//   openapi: '3.0.3',
//   info: {
//     title: 'Moonly API',
//     version: '1.0.0',
//     description: 'REST API Moonly: pelacak siklus haid dan gejala harian. Login lewat POST /auth/login, lalu klik Authorize dan masukkan accessToken.'
//   },
//   servers: [{ url: '/' }],
//   tags: [{ name: 'Auth' }, { name: 'Siklus' }, { name: 'Log Harian' }, { name: 'Gejala' }, { name: 'Pengingat' }, { name: 'Profil' }],
//   components: {
//     securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
//     schemas
//   },
//   paths: {
//     '/auth/register': { post: op('Auth', 'Register', { secured: false, body: 'RegisterInput', res: { 201: ok('Berhasil', ref('Message')) }, codes: [400, 409] }) },
//     '/auth/login': { post: op('Auth', 'Login', { secured: false, body: 'LoginInput', res: { 200: ok('Berhasil', ref('LoginResponse')) }, codes: [400, 401] }) },
//     '/auth/refresh': { post: op('Auth', 'Perbarui access token', { secured: false, body: 'RefreshInput', res: { 200: ok('Berhasil', obj({ accessToken: s })) }, codes: [401] }) },
//     '/auth/logout': { post: op('Auth', 'Logout', { secured: false, body: 'RefreshInput', res: { 200: ok('Berhasil', ref('Message')) } }) },
//     '/cycles': { get: cy.list, post: cy.create },
//     '/cycles/{id}': { get: cy.get, put: cy.update, delete: cy.remove },
//     '/logs': { get: lg.list, post: lg.create },
//     '/logs/{id}': { get: lg.get, put: lg.update, delete: lg.remove },
//     '/symptoms': { get: sy.list, post: sy.create },
//     '/symptoms/{id}': { get: sy.get, put: sy.update, delete: sy.remove },
//     '/reminders': { get: op('Pengingat', 'Daftar pengingat', { res: { 200: ok('Berhasil', arr(ref('Reminder'))) }, codes: [401] }) },
//     '/reminders/{id}': { put: op('Pengingat', 'Ubah pengingat', { params: [idParam], body: 'ReminderInput', res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 403, 404] }) },
//     '/profile': {
//       get: op('Profil', 'Lihat profil', { res: { 200: ok('Berhasil', ref('Profile')) }, codes: [401, 404] }),
//       put: op('Profil', 'Ubah profil', { body: 'ProfileInput', res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 409] })
//     },
//     '/profile/password': { put: op('Profil', 'Ganti password', { body: 'PasswordInput', res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401] }) }
//   }
// };

const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const ex = (summary, value) => ({ summary, value });
const content = (schema, examples) => ({
  'application/json': { schema, ...(examples ? { examples } : {}) }
});
const ok = (description, schema, examples) => ({
  description,
  ...(schema ? { content: content(schema, examples) } : {})
});
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 };
const query = (name, type = 'string', example) => ({
  name, in: 'query', schema: { type }, ...(example !== undefined ? { example } : {})
});
const secure = [{ bearerAuth: [] }];

const errors = {
  400: ok('Validasi gagal', ref('Message'), { contoh: ex('Contoh', { message: 'Tanggal mulai dan tanggal selesai wajib diisi' }) }),
  401: ok('Token tidak ada atau tidak valid', ref('Message'), { contoh: ex('Contoh', { message: 'Token tidak valid atau kedaluwarsa' }) }),
  403: ok('Akses ditolak (data milik akun lain)', ref('Message'), { contoh: ex('Contoh', { message: 'Akses ditolak' }) }),
  404: ok('Data tidak ditemukan', ref('Message'), { contoh: ex('Contoh', { message: 'Data tidak ditemukan' }) }),
  409: ok('Data sudah ada', ref('Message'), { contoh: ex('Contoh', { message: 'Email sudah terdaftar' }) })
};

function op(tag, summary, { params = [], body, res = {}, secured = true, codes = [] } = {}) {
  const responses = { ...res };
  codes.forEach((c) => { responses[c] = errors[c]; });
  return {
    tags: [tag],
    summary,
    ...(secured ? { security: secure } : {}),
    ...(params.length ? { parameters: params } : {}),
    ...(body ? { requestBody: { required: true, content: content(ref(body[0]), body[1]) } } : {}),
    responses
  };
}

const s = { type: 'string' };
const i = { type: 'integer' };
const b = { type: 'boolean' };
const d = { type: 'string', format: 'date' };
const dt = { type: 'string', format: 'date-time' };
const obj = (properties, required = []) => ({ type: 'object', properties, ...(required.length ? { required } : {}) });
const arr = (items) => ({ type: 'array', items });

const schemas = {
  Message: obj({ message: { ...s, example: 'Berhasil' } }),
  RegisterInput: obj({ name: s, email: s, birth_date: d, password: s }, ['name', 'email', 'birth_date', 'password']),
  LoginInput: obj({ email: s, password: s }, ['email', 'password']),
  RefreshInput: obj({ refreshToken: s }, ['refreshToken']),
  Profile: obj({ id: i, name: s, email: s, birth_date: d, avg_cycle_length: i, avg_period_length: i }),
  LoginResponse: obj({ accessToken: s, refreshToken: s, user: ref('Profile') }),
  CycleInput: obj({ start_date: d, end_date: d, flow_intensity: s, notes: s }, ['start_date', 'end_date']),
  Cycle: obj({ id: i, user_id: i, start_date: d, end_date: d, flow_intensity: s, notes: s, period_duration: i, cycle_length: i }),
  SymptomInput: obj({ name: s }, ['name']),
  Symptom: obj({ id: i, user_id: i, name: s }),
  LogInput: obj({
    log_date: d, mood: s, pain_level: { type: 'integer', minimum: 0, maximum: 10 },
    cramp: b, notes: s, symptom_ids: arr(i)
  }, ['log_date']),
  Log: obj({
    id: i, user_id: i, cycle_id: i, log_date: d, mood: s, pain_level: i, cramp: b, notes: s,
    symptoms: arr(obj({ id: i, name: s }))
  }),
  ReminderInput: obj({ title: s, type: s, remind_at: dt, is_active: b }, ['title', 'type', 'remind_at', 'is_active']),
  Reminder: obj({ id: i, user_id: i, title: s, type: s, remind_at: dt, is_active: b }),
  ProfileInput: obj({ name: s, email: s, birth_date: d, avg_cycle_length: i, avg_period_length: i }, ['name', 'email', 'birth_date']),
  PasswordInput: obj({ old_password: s, new_password: s }, ['old_password', 'new_password']),
  Created: obj({ id: i, message: s })
};

/* ---------- Contoh data (selaras dengan seed.js) ---------- */
const registerEx = {
  rina: ex('Rina', { name: 'Rina', email: 'rina@moonly.com', birth_date: '2004-03-12', password: 'password123' }),
  tari: ex('Tari', { name: 'Tari', email: 'tari@moonly.com', birth_date: '2003-11-25', password: 'password123' }),
  wulan: ex('Wulan', { name: 'Wulan', email: 'wulan@moonly.com', birth_date: '2005-07-04', password: 'password123' })
};
const loginEx = {
  nana: ex('Nana (punya semua data contoh)', { email: 'nana@moonly.com', password: 'password123' }),
  salsa: ex('Salsa (data kosong)', { email: 'salsa@moonly.com', password: 'password123' }),
  dinda: ex('Dinda (data kosong)', { email: 'dinda@moonly.com', password: 'password123' })
};
const profileData = { id: 1, name: 'Nana', email: 'nana@moonly.com', birth_date: '2004-05-10', avg_cycle_length: 28, avg_period_length: 6 };

const cycleInEx = {
  juni: ex('Juni 2026', { start_date: '2026-06-10', end_date: '2026-06-15', flow_intensity: 'Sedang', notes: 'Siklus normal' }),
  juli: ex('Juli 2026', { start_date: '2026-07-08', end_date: '2026-07-13', flow_intensity: 'Banyak', notes: 'Hari kedua agak nyeri' }),
  agustus: ex('Agustus 2026', { start_date: '2026-08-05', end_date: '2026-08-10', flow_intensity: 'Sedikit', notes: null })
};
const cycleList = {
  seed: ex('3 siklus contoh (akun Nana)', [
    { id: 3, user_id: 1, start_date: '2026-10-28', end_date: '2026-11-02', flow_intensity: 'Sedang', notes: null, period_duration: 6, cycle_length: null },
    { id: 2, user_id: 1, start_date: '2026-09-30', end_date: '2026-10-05', flow_intensity: 'Banyak', notes: 'Hari kedua agak nyeri', period_duration: 6, cycle_length: 28 },
    { id: 1, user_id: 1, start_date: '2026-09-02', end_date: '2026-09-07', flow_intensity: 'Sedang', notes: 'Siklus normal', period_duration: 6, cycle_length: 28 }
  ])
};

const symptomInEx = {
  kembung: ex('Perut kembung', { name: 'Perut kembung' }),
  punggung: ex('Nyeri punggung', { name: 'Nyeri punggung' }),
  mual: ex('Mual', { name: 'Mual' })
};
const symptomList = {
  seed: ex('3 gejala contoh (akun Nana)', [
    { id: 2, user_id: 1, name: 'Jerawat' },
    { id: 1, user_id: 1, name: 'Kram' },
    { id: 3, user_id: 1, name: 'Sakit kepala' }
  ])
};

const logInEx = {
  log1: ex('Log 5 November', { log_date: '2026-11-05', mood: 'Senang', pain_level: 1, cramp: false, notes: 'Hari yang baik', symptom_ids: [2] }),
  log2: ex('Log 6 November', { log_date: '2026-11-06', mood: 'Biasa', pain_level: 3, cramp: true, notes: 'Sedikit kram', symptom_ids: [1] }),
  log3: ex('Log 7 November', { log_date: '2026-11-07', mood: 'Sedih', pain_level: 5, cramp: false, notes: 'Pusing dan lelah', symptom_ids: [3] })
};
const logList = {
  seed: ex('3 log contoh (akun Nana)', [
    { id: 3, user_id: 1, cycle_id: 3, log_date: '2026-11-01', mood: 'Senang', pain_level: 1, cramp: false, notes: 'Sudah membaik', symptoms: [{ id: 2, name: 'Jerawat' }] },
    { id: 2, user_id: 1, cycle_id: 3, log_date: '2026-10-30', mood: 'Sedih', pain_level: 4, cramp: false, notes: 'Mudah lelah', symptoms: [{ id: 3, name: 'Sakit kepala' }] },
    { id: 1, user_id: 1, cycle_id: 3, log_date: '2026-10-29', mood: 'Biasa', pain_level: 6, cramp: true, notes: 'Kram di perut bawah', symptoms: [{ id: 1, name: 'Kram' }] }
  ])
};

const reminderInEx = {
  haid: ex('Perkiraan haid', { title: 'Perkiraan haid berikutnya', type: 'haid', remind_at: '2026-12-25T08:00:00+07:00', is_active: true }),
  subur: ex('Masa subur', { title: 'Masa subur', type: 'masa_subur', remind_at: '2026-12-10T08:00:00+07:00', is_active: true }),
  log: ex('Nonaktifkan pengingat log', { title: 'Catat log harian', type: 'log_harian', remind_at: '2026-12-20T20:00:00+07:00', is_active: false })
};
const reminderList = {
  seed: ex('3 pengingat contoh (akun Nana)', [
    { id: 2, user_id: 1, title: 'Masa subur', type: 'masa_subur', remind_at: '2026-11-10T01:00:00.000Z', is_active: true },
    { id: 1, user_id: 1, title: 'Perkiraan haid berikutnya', type: 'haid', remind_at: '2026-11-25T01:00:00.000Z', is_active: true },
    { id: 3, user_id: 1, title: 'Catat log harian', type: 'log_harian', remind_at: '2026-12-20T13:00:00.000Z', is_active: false }
  ])
};

const profileInEx = {
  nana: ex('Nana', { name: 'Nana', email: 'nana@moonly.com', birth_date: '2004-05-10', avg_cycle_length: 28, avg_period_length: 6 }),
  siklus30: ex('Siklus 30 hari', { name: 'Nana', email: 'nana@moonly.com', birth_date: '2004-05-10', avg_cycle_length: 30, avg_period_length: 5 }),
  nama: ex('Ganti nama', { name: 'Nisrina', email: 'nana@moonly.com', birth_date: '2004-05-10', avg_cycle_length: 28, avg_period_length: 6 })
};
const passwordEx = {
  satu: ex('Ganti password', { old_password: 'password123', new_password: 'rahasia456' }),
  dua: ex('Kembali ke password awal', { old_password: 'rahasia456', new_password: 'password123' }),
  tiga: ex('Password baru lain', { old_password: 'password123', new_password: 'moonly2026' })
};

const crud = (tag, name, input, output, listQuery, inputEx, listEx) => ({
  list: op(tag, `Daftar ${name}`, { params: listQuery, res: { 200: ok('Berhasil', arr(ref(output)), listEx) }, codes: [400, 401] }),
  create: op(tag, `Tambah ${name}`, { body: [input, inputEx], res: { 201: ok('Dibuat', ref('Created'), { contoh: ex('Contoh', { id: 4, message: `${name} berhasil ditambahkan` }) }) }, codes: [400, 401] }),
  get: op(tag, `Detail ${name}`, { params: [idParam], res: { 200: ok('Berhasil', ref(output)) }, codes: [401, 403, 404] }),
  update: op(tag, `Ubah ${name}`, { params: [idParam], body: [input, inputEx], res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 403, 404] }),
  remove: op(tag, `Hapus ${name}`, { params: [idParam], res: { 200: ok('Berhasil', ref('Message')) }, codes: [401, 403, 404] })
});

const cy = crud('Siklus', 'siklus', 'CycleInput', 'Cycle', [query('month', 'integer', 10), query('year', 'integer', 2026)], cycleInEx, cycleList);
const sy = crud('Gejala', 'gejala', 'SymptomInput', 'Symptom', [query('q', 'string', 'kram')], symptomInEx, symptomList);
const lg = crud('Log Harian', 'log harian', 'LogInput', 'Log', [query('date', 'string', '2026-10-29')], logInEx, logList);

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Moonly API',
    version: '1.0.0',
    description: 'REST API Moonly: pelacak siklus haid dan gejala harian.\n\nCara menguji: jalankan `npm run seed`, login lewat POST /auth/login dengan akun contoh (nana@moonly.com / password123), salin `accessToken`, klik Authorize, lalu tempel token. Setiap endpoint tambah dan ubah punya 3 contoh isian pada dropdown Examples.'
  },
  servers: [{ url: '/' }],
  tags: [{ name: 'Auth' }, { name: 'Siklus' }, { name: 'Log Harian' }, { name: 'Gejala' }, { name: 'Pengingat' }, { name: 'Profil' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas
  },
  paths: {
    '/auth/register': { post: op('Auth', 'Register', { secured: false, body: ['RegisterInput', registerEx], res: { 201: ok('Berhasil', ref('Message'), { contoh: ex('Contoh', { message: 'Registrasi berhasil' }) }) }, codes: [400, 409] }) },
    '/auth/login': {
      post: op('Auth', 'Login', {
        secured: false,
        body: ['LoginInput', loginEx],
        res: { 200: ok('Berhasil', ref('LoginResponse'), { contoh: ex('Contoh', { accessToken: 'eyJhbGciOi...', refreshToken: 'a1b2c3d4e5...', user: profileData }) }) },
        codes: [400, 401]
      })
    },
    '/auth/refresh': {
      post: op('Auth', 'Perbarui access token', {
        secured: false,
        body: ['RefreshInput', { contoh: ex('Isi dengan refreshToken dari login', { refreshToken: 'a1b2c3d4e5...' }) }],
        res: { 200: ok('Berhasil', obj({ accessToken: s }), { contoh: ex('Contoh', { accessToken: 'eyJhbGciOi...' }) }) },
        codes: [401]
      })
    },
    '/auth/logout': {
      post: op('Auth', 'Logout', {
        secured: false,
        body: ['RefreshInput', { contoh: ex('Isi dengan refreshToken dari login', { refreshToken: 'a1b2c3d4e5...' }) }],
        res: { 200: ok('Berhasil', ref('Message'), { contoh: ex('Contoh', { message: 'Logout berhasil' }) }) }
      })
    },
    '/cycles': { get: cy.list, post: cy.create },
    '/cycles/{id}': { get: cy.get, put: cy.update, delete: cy.remove },
    '/logs': { get: lg.list, post: lg.create },
    '/logs/{id}': { get: lg.get, put: lg.update, delete: lg.remove },
    '/symptoms': { get: sy.list, post: sy.create },
    '/symptoms/{id}': { get: sy.get, put: sy.update, delete: sy.remove },
    '/reminders': { get: op('Pengingat', 'Daftar pengingat', { res: { 200: ok('Berhasil', arr(ref('Reminder')), reminderList) }, codes: [401] }) },
    '/reminders/{id}': { put: op('Pengingat', 'Ubah pengingat', { params: [idParam], body: ['ReminderInput', reminderInEx], res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 403, 404] }) },
    '/profile': {
      get: op('Profil', 'Lihat profil', { res: { 200: ok('Berhasil', ref('Profile'), { contoh: ex('Contoh', profileData) }) }, codes: [401, 404] })
    },
    '/profile/{id}': {
      put: op('Profil', 'Ubah profil', { params: [idParam], body: ['ProfileInput', profileInEx], res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 403, 404, 409] })
    },
    '/profile/password/{id}': {
      put: op('Profil', 'Ganti password', { params: [idParam], body: ['PasswordInput', passwordEx], res: { 200: ok('Berhasil', ref('Message')) }, codes: [400, 401, 403, 404] })
    }
  }
};