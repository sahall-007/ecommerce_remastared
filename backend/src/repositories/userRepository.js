const User = require('../models/User');

const findByEmail = (email) => User.findOne({ email }).select('+password');
const findById = (id) => User.findById(id);
const findByIdWithPassword = (id) => User.findById(id).select('+password');
const createUser = (data) => User.create(data);
const updateUser = (id, data) => User.findByIdAndUpdate(id, data, { new: true });

module.exports = { findByEmail, findById, findByIdWithPassword, createUser, updateUser };
