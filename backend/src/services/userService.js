const bcrypt = require('bcryptjs');
const userRepo = require('../repositories/userRepository');
const errorMessages = require('../constants/errorMessages');
const { getPagination } = require('../utils/pagination');

const getProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  if (user.isBlocked) {
    const err = new Error(errorMessages.USER_BLOCKED);
    err.statusCode = 403;
    throw err;
  }
  return user;
};

const updateProfile = async (userId, { name, profileImage }) => {
  const update = {};
  if (name !== undefined) update.name = name;
  if (profileImage !== undefined) update.profileImage = profileImage;
  const user = await userRepo.updateUser(userId, update);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const addAddress = async (userId, addressData) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  if (user.addresses.length >= 3) {
    const err = new Error(errorMessages.MAX_ADDRESSES);
    err.statusCode = 400;
    throw err;
  }
  user.addresses.push(addressData);
  await user.save();
  return user;
};

const updateAddress = async (userId, addressId, addressData) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  const address = user.addresses.id(addressId);
  if (!address) {
    const err = new Error(errorMessages.ADDRESS_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  Object.assign(address, addressData);
  await user.save();
  return user;
};

const deleteAddress = async (userId, addressId) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  const address = user.addresses.id(addressId);
  if (!address) {
    const err = new Error(errorMessages.ADDRESS_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  address.deleteOne();
  await user.save();
  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await userRepo.findByIdWithPassword(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) {
    const err = new Error(errorMessages.WRONG_PASSWORD);
    err.statusCode = 400;
    throw err;
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  return true;
};

const getAdminUsers = async (page = 1, limit = 10, search = '') => {
  const filter = { isGuest: false };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [users, total] = await Promise.all([
    userRepo.findAllUsers(filter, skip, parseInt(limit, 10)),
    userRepo.countUsers(filter),
  ]);
  return { users, pagination: getPagination(page, limit, total) };
};

const updateUserBlockStatus = async (userId, isBlocked) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  user.isBlocked = isBlocked !== undefined ? Boolean(isBlocked) : !user.isBlocked;
  await user.save();
  return user;
};

module.exports = {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  changePassword,
  getAdminUsers,
  updateUserBlockStatus,
};
