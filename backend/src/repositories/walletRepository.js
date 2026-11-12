const WalletTransaction = require('../models/WalletTransaction');

const createTransaction = (data) => WalletTransaction.create(data);

const findByUser = (userId, skip, limit) =>
  WalletTransaction.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

const countByUser = (userId) => WalletTransaction.countDocuments({ user: userId });

module.exports = { createTransaction, findByUser, countByUser };
