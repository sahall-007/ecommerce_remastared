const cartService = require('../services/cartService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.CART_FETCHED, { cart });
  } catch (err) {
    next(err);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const cart = await cartService.addToCart(req.user.userId, req.body);
    sendSuccess(res, statusCodes.OK, messages.CART_ITEM_ADDED, { cart });
  } catch (err) {
    next(err);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const cart = await cartService.updateCartItem(req.user.userId, req.body);
    sendSuccess(res, statusCodes.OK, messages.CART_ITEM_UPDATED, { cart });
  } catch (err) {
    next(err);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await cartService.removeCartItem(req.user.userId, req.body);
    sendSuccess(res, statusCodes.OK, messages.CART_ITEM_REMOVED, { cart });
  } catch (err) {
    next(err);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await cartService.clearCart(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.CART_CLEARED, { cart });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
