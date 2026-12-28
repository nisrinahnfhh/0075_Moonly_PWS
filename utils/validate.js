function pad(n) {
  return String(n).padStart(2, '0');
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00');
  return !isNaN(d.getTime()) && s === `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isEmail(s) {
  return typeof s === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function isValidName(s) {
  if (typeof s !== 'string') return false;
  const trimmed = s.trim();
  if (!trimmed) return false;
  if (!/\p{L}/u.test(trimmed)) return false;
  return /^[\p{L}\s.,]+$/u.test(trimmed);
}

function isStrongPassword(s) {
  if (typeof s !== 'string') return false;
  return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
}

module.exports = { today, isDate, isEmail, isValidName, isStrongPassword };