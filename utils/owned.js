async function findOwned(Model, id, userId) {
  if (!Number.isInteger(Number(id))) return { status: 404 };
  const row = await Model.findByPk(Number(id));
  if (!row) return { status: 404 };
  if (row.user_id !== userId) return { status: 403 };
  return { row };
}

function denied(res, f) {
  return res
    .status(f.status)
    .json({ message: f.status === 404 ? 'Data tidak ditemukan' : 'Akses ditolak' });
}

module.exports = { findOwned, denied };