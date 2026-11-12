const authService = require('../services/authService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const register = async (req, res, next) => {
  try {
    const { accessToken, refreshToken, user } = await authService.register(req.body);
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    sendSuccess(res, statusCodes.CREATED, messages.REGISTER_SUCCESS, { accessToken, user });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { accessToken, refreshToken, user } = await authService.login(req.body);
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    sendSuccess(res, statusCodes.OK, messages.LOGIN_SUCCESS, { accessToken, user });
  } catch (err) {
    next(err);
  }
};

const guest = async (req, res, next) => {
  try {
    const result = await authService.createGuest();
    sendSuccess(res, statusCodes.CREATED, messages.GUEST_LOGIN_SUCCESS, result);
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    const result = await authService.refresh(token);
    sendSuccess(res, statusCodes.OK, messages.TOKEN_REFRESHED, result);
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  res.clearCookie('refreshToken');
  sendSuccess(res, statusCodes.OK, messages.LOGOUT_SUCCESS);
};

module.exports = { register, login, guest, refresh, logout };
