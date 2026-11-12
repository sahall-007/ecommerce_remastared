const walletRepo = require('../repositories/walletRepository');
const userRepo = require('../repositories/userRepository');
const { getPagination } = require('../utils/pagination');

const getWallet = async (userId, page = 1, limit = 10) => {
  const user = await userRepo.findById(userId);
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [transactions, total] = await Promise.all([
    walletRepo.findByUser(userId, skip, parseInt(limit)),
    walletRepo.countByUser(userId),
  ]);
  return {
    balance: user ? user.wallet.balance : 0,
    transactions,
    pagination: getPagination(page, limit, total),
  };
};

module.exports = { getWallet };
