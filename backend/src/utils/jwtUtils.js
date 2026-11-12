const jwt = require('jsonwebtoken');

const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_ACCESS, { expiresIn: '15m' });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_REFRESH, { expiresIn: '7d' });
};

const generateGuestToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_ACCESS, { expiresIn: '1h' });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateGuestToken,
  verifyAccessToken,
  verifyRefreshToken,
};
