const { Op } = require('sequelize');
const { sequelize, DailyLog, Cycle, CustomSymptom, LogSymptom } = require('../models');
const { isDate } = require('../utils/validate');
const { findOwned, denied } = require('../utils/owned');

const include = [{
  model: CustomSymptom,
  as: 'symptoms',
  attributes: ['id', 'name'],
  through: { attributes: [] }
}];

async function validate(body, userId, ignoreId = 0) {
  const { log_date, mood, pain_level, cramp, notes } = body;
  const ids = Array.isArray(body.symptom_ids)
    ? [...new Set(body.symptom_ids.map(Number))]
    : [];

  if (!log_date) return { error: 'Tanggal wajib diisi' };
  if (!isDate(log_date)) return { error: 'Format tanggal harus YYYY-MM-DD' };
  if (ids.some((x) => !Number.isInteger(x))) return { error: 'Gejala tidak valid' };

  const hasPain = pain_level !== undefined && pain_level !== null && pain_level !== '';
  if (hasPain) {
    const p = Number(pain_level);
    if (!Number.isInteger(p) || p < 0 || p > 10) return { error: 'Tingkat nyeri harus antara 0 dan 10' };
  }
  const hasCramp = typeof cramp === 'boolean';
  const hasNotes = !!(notes && String(notes).trim());
  if (!mood && !hasPain && !hasCramp && !hasNotes && ids.length === 0) {
    return { error: 'Isi minimal satu data log' };
  }
  if (mood && String(mood).length > 30) return { error: 'Mood maksimal 30 karakter' };

  const dup = await DailyLog.findOne({
    where: { user_id: userId, log_date, id: { [Op.ne]: ignoreId } }
  });
  if (dup) return { error: 'Tanggal ini sudah memiliki log' };

  if (ids.length) {
        const count = await CustomSymptom.count({
      where: { id: { [Op.in]: ids }, [Op.or]: [{ user_id: userId }, { is_default: true }] }
    });
    if (count !== ids.length) return { error: 'Gejala tidak valid' };
  }

  return {
    data: {
      log_date,
      mood: mood || null,
      pain_level: hasPain ? Number(pain_level) : null,
      cramp: hasCramp ? cramp : null,
      notes: hasNotes ? String(notes) : null,
      ids
    }
  };
}

async function cycleFor(userId, date) {
  const c = await Cycle.findOne({
    where: { user_id: userId, start_date: { [Op.lte]: date }, end_date: { [Op.gte]: date } }
  });
  return c ? c.id : null;
}

exports.getAll = async (req, res) => {
  const { date, symptom_id } = req.query;
  const where = { user_id: req.userId };

  if (date) {
    if (!isDate(date)) return res.status(400).json({ message: 'Format tanggal harus YYYY-MM-DD' });
    where.log_date = date;
  }
  if (symptom_id) {
    const sid = Number(symptom_id);
    if (!Number.isInteger(sid)) return res.status(400).json({ message: 'Gejala tidak valid' });
    const links = await LogSymptom.findAll({ where: { symptom_id: sid }, attributes: ['log_id'] });
    where.id = { [Op.in]: links.map((l) => l.log_id) };
  }

  const rows = await DailyLog.findAll({ where, include, order: [['log_date', 'DESC']] });
  res.json(rows);
};

exports.getOne = async (req, res) => {
  const f = await findOwned(DailyLog, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  const row = await DailyLog.findByPk(f.row.id, { include });
  res.json(row);
};

exports.create = async (req, res) => {
  const v = await validate(req.body, req.userId);
  if (v.error) return res.status(400).json({ message: v.error });
  const d = v.data;
  const cycleId = await cycleFor(req.userId, d.log_date);

  const log = await sequelize.transaction(async (t) => {
    const l = await DailyLog.create({
      user_id: req.userId,
      cycle_id: cycleId,
      log_date: d.log_date,
      mood: d.mood,
      pain_level: d.pain_level,
      cramp: d.cramp,
      notes: d.notes
    }, { transaction: t });
    await l.setSymptoms(d.ids, { transaction: t });
    return l;
  });
  res.status(201).json({ id: log.id, message: 'Log berhasil ditambahkan' });
};

exports.update = async (req, res) => {
  const f = await findOwned(DailyLog, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  const v = await validate(req.body, req.userId, f.row.id);
  if (v.error) return res.status(400).json({ message: v.error });
  const d = v.data;
  const cycleId = await cycleFor(req.userId, d.log_date);

  await sequelize.transaction(async (t) => {
    await f.row.update({
      cycle_id: cycleId,
      log_date: d.log_date,
      mood: d.mood,
      pain_level: d.pain_level,
      cramp: d.cramp,
      notes: d.notes
    }, { transaction: t });
    await f.row.setSymptoms(d.ids, { transaction: t });
  });
  res.json({ message: 'Log berhasil diubah' });
};

exports.remove = async (req, res) => {
  const f = await findOwned(DailyLog, req.params.id, req.userId);
  if (f.status) return denied(res, f);
  await f.row.destroy();
  res.json({ message: 'Log berhasil dihapus' });
};