const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User } = require('../models');
const { isEmail, isDate, today } = require('../utils/validate');

const ATTRS = ['id', 'name', 'email', 'birth_date', 'avg_cycle_length', 'avg_period_length'];
const positiveInt = (v) => Number.isInteger(Number(v)) && Number(v) > 0;
const filled = (v) => v !== undefined && v !== null && v !== '';

exports.get = async (req, res) => {
  const user = await User.findByPk(req.userId, { attributes: ATTRS });
  if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
  res.json(user);
};

exports.update = async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const { birth_date, avg_cycle_length, avg_period_length } = req.body;

  if (!name || !email || !birth_date) {
    return res.status(400).json({ message: 'Nama, email, dan tanggal lahir wajib diisi' });
  }
  if (!isEmail(email)) return res.status(400).json({ message: 'Format email tidak valid' });
  if (!isDate(birth_date) || birth_date > today()) {
    return res.status(400).json({ message: 'Tanggal lahir tidak valid' });
  }
  const hasCycle = filled(avg_cycle_length);
  const hasPeriod = filled(avg_period_length);
  if ((hasCycle && !positiveInt(avg_cycle_length)) || (hasPeriod && !positiveInt(avg_period_length))) {
    return res.status(400).json({ message: 'Rata-rata panjang siklus dan durasi haid harus berupa angka positif' });
  }

  const dup = await User.findOne({ where: { email, id: { [Op.ne]: req.userId } } });
  if (dup) return res.status(409).json({ message: 'Email sudah dipakai' });

  await User.update({
    name,
    email,
    birth_date,
    avg_cycle_length: hasCycle ? Number(avg_cycle_length) : null,
    avg_period_length: hasPeriod ? Number(avg_period_length) : null
  }, { where: { id: req.userId } });
  res.json({ message: 'Profil berhasil diperbarui' });
};

exports.changePassword = async (req, res) => {
  const oldPassword = String(req.body.old_password || '');
  const newPassword = String(req.body.new_password || '');

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: 'Password lama dan baru wajib diisi' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'Password baru minimal 8 karakter' });
  }

  const user = await User.findByPk(req.userId);
  const ok = user && (await bcrypt.compare(oldPassword, user.password_hash));
  if (!ok) return res.status(400).json({ message: 'Password lama salah' });

  await user.update({ password_hash: await bcrypt.hash(newPassword, 10) });
  res.json({ message: 'Password berhasil diganti' });
};