const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { sequelize, User, RefreshToken, CustomSymptom, Reminder } = require('../models');
const { isEmail, isDate, isValidName, isStrongPassword, today } = require('../utils/validate');
const { signAccessToken, generateRefreshToken, REFRESH_DAYS } = require('../utils/token');

exports.register = async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const birth_date = req.body.birth_date;
  const password = String(req.body.password || '');

  // Wajib diisi per field
  if (!name) {
    return res.status(400).json({ message: 'Nama wajib diisi' });
  }
  if (!isValidName(name)) {
    return res.status(400).json({
      message: 'Nama tidak boleh mengandung angka atau karakter spesial, hanya huruf, spasi, titik (.), dan koma (,) untuk gelar'
    });
  }

  if (!email) {
    return res.status(400).json({ message: 'Email wajib diisi' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ message: 'Format email harus menggunakan pola [isi]@[isi].[isi]' });
  }

  if (!birth_date || String(birth_date).trim() === '') {
    return res.status(400).json({ message: 'Tanggal lahir wajib diisi' });
  }
  if (!isDate(birth_date) || birth_date > today()) {
    return res.status(400).json({ message: 'Tanggal lahir tidak valid (gunakan format YYYY-MM-DD dan tidak boleh melebihi hari ini)' });
  }

  if (!password) {
    return res.status(400).json({ message: 'Password wajib diisi' });
  }
  if (!isStrongPassword(password)) {
    return res.status(400).json({
      message: 'Password wajib diisi minimal 8 karakter dengan kombinasi huruf dan angka'
    });
  }

  const exist = await User.findOne({ where: { email } });
  if (exist) return res.status(409).json({ message: 'Email sudah terdaftar' });

  const hash = await bcrypt.hash(password, 10);
  await sequelize.transaction(async (t) => {
    const user = await User.create({ name, email, password_hash: hash, birth_date }, { transaction: t });

    await CustomSymptom.bulkCreate(
      ['Kram', 'Jerawat', 'Sakit kepala'].map((n) => ({ user_id: user.id, name: n })),
      { transaction: t }
    );

    const besok = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await Reminder.bulkCreate([
      { user_id: user.id, title: 'Perkiraan haid berikutnya', type: 'haid', remind_at: besok, is_active: true },
      { user_id: user.id, title: 'Masa subur', type: 'masa_subur', remind_at: besok, is_active: true },
      { user_id: user.id, title: 'Catat log harian', type: 'log_harian', remind_at: besok, is_active: true }
    ], { transaction: t });
  });

  res.status(201).json({ message: 'Registrasi berhasil' });
};

exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi' });
  }

  const user = await User.findOne({ where: { email } });
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return res.status(401).json({ message: 'Email atau password salah' });

  const accessToken = signAccessToken(user.id);
  const refreshToken = generateRefreshToken();
  await RefreshToken.create({
    user_id: user.id,
    token: refreshToken,
    expires_at: new Date(Date.now() + REFRESH_DAYS * 24 * 60 * 60 * 1000)
  });

  res.json({
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      birth_date: user.birth_date,
      avg_cycle_length: user.avg_cycle_length,
      avg_period_length: user.avg_period_length
    }
  });
};

exports.refresh = async (req, res) => {
  const refreshToken = String(req.body.refreshToken || '');
  if (!refreshToken) return res.status(401).json({ message: 'Refresh token wajib diisi' });

  const row = await RefreshToken.findOne({
    where: { token: refreshToken, revoked: false, expires_at: { [Op.gt]: new Date() } }
  });
  if (!row) return res.status(401).json({ message: 'Refresh token tidak valid atau kedaluwarsa' });

  res.json({ accessToken: signAccessToken(row.user_id) });
};

exports.logout = async (req, res) => {
  const refreshToken = String(req.body.refreshToken || '');
  if (refreshToken) {
    await RefreshToken.update({ revoked: true }, { where: { token: refreshToken } });
  }
  res.json({ message: 'Logout berhasil' });
};