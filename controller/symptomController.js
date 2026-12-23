const { Op, where, fn, col } = require('sequelize');
const { CustomSymptom } = require('../models');
const { findOwned, denied } = require('../utils/owned');

async function validate(body, userId, ignoreId = 0) {
  const name = String(body.name || '').trim();
  if (!name) return 'Nama gejala wajib diisi';
  if (name.length > 100) return 'Nama gejala maksimal 100 karakter';
  const dup = await CustomSymptom.findOne({
    where: { user_id: userId, name, id: { [Op.ne]: ignoreId } }
  });
  if (dup) return 'Nama gejala sudah dipakai';
  return null;
}

exports.getAll = async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const rows = await CustomSymptom.findAll({
    where: {
      user_id: req.userId,
      [Op.and]: [where(fn('lower', col('name')), { [Op.like]: `%${q}%` })]
    },
    order: [['name', 'ASC']]
  });
  res.json(rows);
};

exports.getOne = async (req, res) => {
  const f = await findOwned(CustomSymptom, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  res.json(f.row);
};

exports.create = async (req, res) => {
  const error = await validate(req.body, req.userId);
  if (error) return res.status(400).json({ message: error });
  const row = await CustomSymptom.create({
    user_id: req.userId,
    name: String(req.body.name).trim()
  });
  res.status(201).json({ id: row.id, message: 'Gejala berhasil ditambahkan' });
};

exports.update = async (req, res) => {
  const f = await findOwned(CustomSymptom, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  const error = await validate(req.body, req.userId, f.row.id);
  if (error) return res.status(400).json({ message: error });
  await f.row.update({ name: String(req.body.name).trim() });
  res.json({ message: 'Gejala berhasil diubah' });
};

exports.remove = async (req, res) => {
  const f = await findOwned(CustomSymptom, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  await f.row.destroy();
  res.json({ message: 'Gejala berhasil dihapus' });
};