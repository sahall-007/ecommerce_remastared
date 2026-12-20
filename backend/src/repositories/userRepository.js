const User = require('../models/User');

const findByEmail = (email) =>
  User.findOne({ email, authProvider: { $ne: 'github' } }).select('+password');
const findByGithubId = (githubId) => User.findOne({ githubId });
const findById = (id) => User.findById(id);
const findByIdWithPassword = (id) => User.findById(id).select('+password');
const createUser = (data) => User.create(data);
const updateUser = (id, data) => User.findByIdAndUpdate(id, data, { new: true });

const findAllUsers = (filter = {}, skip = 0, limit = 10) =>
  User.find(filter)
    .select('name email role isBlocked isGuest createdAt')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

const countUsers = (filter = {}) => User.countDocuments(filter);

module.exports = {
  findByEmail,
  findByGithubId,
  findById,
  findByIdWithPassword,
  createUser,
  updateUser,
  findAllUsers,
  countUsers,
};
