const walletService = require('../services/walletService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getWallet = async (req, res, next) => {
  try {
    const result = await walletService.getWallet(req.user.userId, req.query.page, req.query.limit);
    sendSuccess(res, statusCodes.OK, messages.WALLET_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

module.exports = { getWallet };
