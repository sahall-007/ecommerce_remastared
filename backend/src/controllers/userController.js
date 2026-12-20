const userService = require('../services/userService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.PROFILE_FETCHED, { user });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    if (req.is('multipart/form-data') && !req.file) {
      return res.status(400).json({ success: false, message: 'No image file uploaded' });
    }
    const payload = { ...req.body };
    if (req.file) {
      payload.profileImage = `/uploads/${req.file.filename}`;
    }
    const user = await userService.updateProfile(req.user.userId, payload);
    sendSuccess(res, statusCodes.OK, messages.PROFILE_UPDATED, { user });
  } catch (err) {
    next(err);
  }
};

const addAddress = async (req, res, next) => {
  try {
    const user = await userService.addAddress(req.user.userId, req.body);
    sendSuccess(res, statusCodes.CREATED, messages.ADDRESS_ADDED, { user });
  } catch (err) {
    next(err);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const user = await userService.updateAddress(req.user.userId, req.params.addressId, req.body);
    sendSuccess(res, statusCodes.OK, messages.ADDRESS_UPDATED, { user });
  } catch (err) {
    next(err);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const user = await userService.deleteAddress(req.user.userId, req.params.addressId);
    sendSuccess(res, statusCodes.OK, messages.ADDRESS_DELETED, { user });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    await userService.changePassword(req.user.userId, req.body);
    sendSuccess(res, statusCodes.OK, messages.PASSWORD_CHANGED);
  } catch (err) {
    next(err);
  }
};

const getAdminUsers = async (req, res, next) => {
  try {
    const { page, limit, search } = req.query;
    const result = await userService.getAdminUsers(page, limit, search);
    sendSuccess(res, statusCodes.OK, messages.USERS_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

const blockUser = async (req, res, next) => {
  try {
    const user = await userService.updateUserBlockStatus(req.params.id, req.body.isBlocked);
    sendSuccess(res, statusCodes.OK, messages.USER_STATUS_UPDATED, { user });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  changePassword,
  getAdminUsers,
  blockUser,
};
