const bcrypt = require('bcryptjs');
const userRepo = require('../repositories/userRepository');
const errorMessages = require('../constants/errorMessages');

const getProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) {
    const err = new Error(errorMessages.USER_NOT_FOUND);
    err.statusCode = 404;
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

module.exports = { getProfile, updateProfile, addAddress, updateAddress, deleteAddress, changePassword };
