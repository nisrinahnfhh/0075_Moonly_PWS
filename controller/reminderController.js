const { Reminder } = require('../models');
const { findOwned, denied } = require('../utils/owned');

exports.getAll = async (req, res) => {
  const rows = await Reminder.findAll({
    where: { user_id: req.userId },
    order: [['remind_at', 'ASC']]
  });
  res.json(rows);
};

exports.update = async (req, res) => {
  const f = await findOwned(Reminder, req.params.id, req.userId);
  if (f.status) return denied(res, f);

  const title = String(req.body.title || '').trim();
  const type = String(req.body.type || '').trim();
  const remindAt = String(req.body.remind_at || '').trim();
  const isActive = req.body.is_active;

  if (!title || !type || !remindAt) {
    return res.status(400).json({ message: 'Judul, jenis, tanggal, dan jam wajib diisi' });
  }
  if (title.length > 100 || type.length > 30) {
    return res.status(400).json({ message: 'Judul maksimal 100 karakter dan jenis maksimal 30 karakter' });
  }
  if (!/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(remindAt) || isNaN(Date.parse(remindAt))) {
    return res.status(400).json({ message: 'Format tanggal dan jam tidak valid (contoh: 2026-12-20T08:00:00+07:00)' });
  }
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'Status aktif harus berupa true atau false' });
  }

  await f.row.update({ title, type, remind_at: new Date(remindAt), is_active: isActive });
  res.json({ message: 'Pengingat berhasil diubah' });
};