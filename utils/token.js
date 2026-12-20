const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const REFRESH_DAYS = Number(process.env.REFRESH_TOKEN_DAYS) || 7;

function signAccessToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || '15m'
  });
}

function generateRefreshToken() {
  return crypto.randomBytes(48).toString('hex');
}

module.exports = { signAccessToken, generateRefreshToken, REFRESH_DAYS };