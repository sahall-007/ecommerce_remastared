const { verifyAccessToken } = require('../utils/jwtUtils');
const statusCodes = require('../constants/statusCodes');
const errorMessages = require('../constants/errorMessages');
const { sendError } = require('../utils/responseHandler');
const userRepo = require('../repositories/userRepository');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, statusCodes.UNAUTHORIZED, errorMessages.NO_TOKEN);
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyAccessToken(token);
    const user = await userRepo.findById(decoded.userId);
    if (!user) {
      return sendError(res, statusCodes.UNAUTHORIZED, errorMessages.USER_NOT_FOUND);
    }
    if (user.isBlocked) {
      return res.status(statusCodes.FORBIDDEN).json({
        success: false,
        message: errorMessages.USER_BLOCKED,
        isBlocked: true,
      });
    }
    req.user = { userId: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    return sendError(res, statusCodes.UNAUTHORIZED, errorMessages.INVALID_TOKEN);
  }
};

const requireAuth = (req, res, next) => {
  if (req.user && req.user.role === 'guest') {
    return sendError(res, statusCodes.UNAUTHORIZED, errorMessages.GUEST_RESTRICTED);
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return sendError(res, statusCodes.FORBIDDEN, errorMessages.FORBIDDEN);
  }
  next();
};

module.exports = { authenticate, requireAuth, requireAdmin };
