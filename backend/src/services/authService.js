const bcrypt = require('bcryptjs');
const userRepo = require('../repositories/userRepository');
const { generateAccessToken, generateRefreshToken, generateGuestToken } = require('../utils/jwtUtils');
const errorMessages = require('../constants/errorMessages');

const register = async ({ name, email, password }) => {
  const existing = await userRepo.findByEmail(email);
  if (existing) {
    const err = new Error(errorMessages.EMAIL_TAKEN);
    err.statusCode = 409;
    throw err;
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await userRepo.createUser({ name, email, password: hashed, role: 'user' });
  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user._id });
  return {
    accessToken,
    refreshToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  };
};

const login = async ({ email, password }) => {
  const user = await userRepo.findByEmail(email);
  if (!user) {
    const err = new Error(errorMessages.INVALID_CREDENTIALS);
    err.statusCode = 401;
    throw err;
  }
  if (user.isBlocked) {
    const err = new Error(errorMessages.USER_BLOCKED);
    err.statusCode = 403;
    throw err;
  }
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    const err = new Error(errorMessages.INVALID_CREDENTIALS);
    err.statusCode = 401;
    throw err;
  }
  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user._id });
  return {
    accessToken,
    refreshToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  };
};

const createGuest = async () => {
  const user = await userRepo.createUser({ name: 'Guest', role: 'guest', isGuest: true });
  const accessToken = generateGuestToken({ userId: user._id, role: 'guest' });
  return { accessToken, user: { id: user._id, name: user.name, role: user.role } };
};

const refresh = async (token) => {
  if (!token) {
    const err = new Error(errorMessages.NO_REFRESH_TOKEN);
    err.statusCode = 401;
    throw err;
  }
  const { verifyRefreshToken } = require('../utils/jwtUtils');
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    const err = new Error(errorMessages.INVALID_TOKEN);
    err.statusCode = 401;
    throw err;
  }
  const user = await userRepo.findById(decoded.userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 401;
    throw err;
  }
  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  return { accessToken };
};

module.exports = { register, login, createGuest, refresh };
