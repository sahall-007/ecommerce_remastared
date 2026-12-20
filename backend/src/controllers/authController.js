const crypto = require('crypto');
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

const githubAuth = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  if (!clientId) {
    return res.redirect(`${frontendUrl}/login?error=github_not_configured`);
  }

  const state = crypto.randomBytes(16).toString('hex');
  res.cookie('github_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
  });

  const redirectUri =
    process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/api/auth/github/callback';
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'read:user user:email',
    state,
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
};

const githubCallback = async (req, res) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const { code, state, error } = req.query;
  const savedState = req.cookies?.github_oauth_state;
  res.clearCookie('github_oauth_state');

  if (error || !code || !state || state !== savedState) {
    return res.redirect(`${frontendUrl}/login?error=github_auth_failed`);
  }

  try {
    const { refreshToken } = await authService.loginWithGithub(code);
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.redirect(`${frontendUrl}/auth/github/callback`);
  } catch (err) {
    const codeParam = err.statusCode === 403 ? 'account_blocked' : 'github_auth_failed';
    return res.redirect(`${frontendUrl}/login?error=${codeParam}`);
  }
};

module.exports = { register, login, guest, refresh, logout, githubAuth, githubCallback };
