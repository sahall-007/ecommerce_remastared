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
  const user = await userRepo.createUser({
    name,
    email,
    password: hashed,
    authProvider: 'local',
    role: 'user',
  });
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
  return { user: { name: 'Guest', role: 'guest', isGuest: true } };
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

const loginWithGithub = async (code) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const redirectUri =
    process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/api/auth/github/callback';

  if (!clientId || !clientSecret) {
    const err = new Error('GitHub OAuth is not configured on the server');
    err.statusCode = 500;
    throw err;
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    const err = new Error(tokenData.error_description || 'Failed to authenticate with GitHub');
    err.statusCode = 401;
    throw err;
  }

  const ghHeaders = {
    Authorization: `Bearer ${tokenData.access_token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ShopNow-App',
  };

  const profileRes = await fetch('https://api.github.com/user', { headers: ghHeaders });
  const profile = await profileRes.json();
  if (!profileRes.ok || !profile.id) {
    const err = new Error('Failed to fetch GitHub user profile');
    err.statusCode = 401;
    throw err;
  }

  let email = profile.email;
  if (!email) {
    const emailsRes = await fetch('https://api.github.com/user/emails', { headers: ghHeaders });
    if (emailsRes.ok) {
      const emails = await emailsRes.json();
      if (Array.isArray(emails)) {
        const primary =
          emails.find((e) => e.primary && e.verified) ||
          emails.find((e) => e.verified) ||
          emails.find((e) => e.primary) ||
          emails[0];
        email = primary?.email;
      }
    }
  }

  const githubId = String(profile.id);
  let user = await userRepo.findByGithubId(githubId);

  if (!user) {
    user = await userRepo.createUser({
      name: profile.name || profile.login || 'GitHub User',
      email: (email || `${githubId}@users.noreply.github.com`).toLowerCase(),
      githubId,
      authProvider: 'github',
      profileImage: profile.avatar_url || undefined,
      role: 'user',
    });
  } else if (profile.avatar_url && !user.profileImage) {
    user = await userRepo.updateUser(user._id, { profileImage: profile.avatar_url });
  }

  if (user.isBlocked) {
    const err = new Error(errorMessages.USER_BLOCKED);
    err.statusCode = 403;
    throw err;
  }

  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user._id });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      authProvider: user.authProvider,
    },
  };
};

module.exports = { register, login, createGuest, refresh, loginWithGithub };
