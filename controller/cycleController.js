const { Op } = require('sequelize');
const { Cycle } = require('../models');
const { isDate, today } = require('../utils/validate');
const { findOwned, denied } = require('../utils/owned');

const DAY = 24 * 60 * 60 * 1000;
const diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

async function loadAll(userId) {
  const all = await Cycle.findAll({ where: { user_id: userId }, order: [['start_date', 'ASC']] });
  return all.map((c, i) => {
    const j = c.toJSON();
    j.period_duration = diff(j.start_date, j.end_date) + 1;
    j.cycle_length = all[i + 1] ? diff(j.start_date, all[i + 1].start_date) : null;
    return j;
  });
}

async function validate(body, userId, ignoreId = 0) {
  const { start_date, end_date, flow_intensity } = body;
  if (!start_date || !end_date) return 'Tanggal mulai dan tanggal selesai wajib diisi';
  if (!isDate(start_date) || !isDate(end_date)) return 'Format tanggal harus YYYY-MM-DD';
  if (end_date < start_date) return 'Tanggal selesai tidak boleh sebelum tanggal mulai';
  if (start_date > today()) return 'Tanggal mulai tidak boleh di masa depan';
  if (flow_intensity && String(flow_intensity).length > 20) return 'Intensitas aliran maksimal 20 karakter';
  const overlap = await Cycle.findOne({
    where: {
      user_id: userId,
      id: { [Op.ne]: ignoreId },
      start_date: { [Op.lte]: end_date },
      end_date: { [Op.gte]: start_date }
    }
  });
  if (overlap) return 'Rentang siklus tidak boleh tumpang tindih';
  return null;
}

exports.getAll = async (req, res) => {
  const { month, year } = req.query;
  let rows = await loadAll(req.userId);

  if (month || year) {
    const m = Number(month);
    const y = Number(year);
    if (!month || !year || !(m >= 1 && m <= 12) || !(y >= 1900 && y <= 2100)) {
      return res.status(400).json({ message: 'Bulan dan tahun harus dipilih dengan benar' });
    }
    rows = rows.filter(
      (r) => Number(r.start_date.slice(0, 4)) === y && Number(r.start_date.slice(5, 7)) === m
    );
  }
  res.json(rows.reverse());
};

exports.getOne = async (req, res) => {
  const f = await findOwned(Cycle, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  const rows = await loadAll(req.userId);
  res.json(rows.find((r) => r.id === f.row.id));
};

exports.create = async (req, res) => {
  const error = await validate(req.body, req.userId);
  if (error) return res.status(400).json({ message: error });
  const { start_date, end_date, flow_intensity, notes } = req.body;
  const row = await Cycle.create({
    user_id: req.userId,
    start_date,
    end_date,
    flow_intensity: flow_intensity || null,
    notes: notes || null
  });
  res.status(201).json({ id: row.id, message: 'Siklus berhasil ditambahkan' });
};

exports.update = async (req, res) => {
  const f = await findOwned(Cycle, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  const error = await validate(req.body, req.userId, f.row.id);
  if (error) return res.status(400).json({ message: error });
  const { start_date, end_date, flow_intensity, notes } = req.body;
  await f.row.update({
    start_date,
    end_date,
    flow_intensity: flow_intensity || null,
    notes: notes || null
  });
  res.json({ message: 'Siklus berhasil diubah' });
};

exports.remove = async (req, res) => {
  const f = await findOwned(Cycle, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  await f.row.destroy();
  res.json({ message: 'Siklus berhasil dihapus' });
};