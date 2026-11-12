const wishlistService = require('../services/wishlistService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await wishlistService.getWishlist(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.WISHLIST_FETCHED, { wishlist });
  } catch (err) {
    next(err);
  }
};

const toggleWishlist = async (req, res, next) => {
  try {
    const result = await wishlistService.toggleWishlist(req.user.userId, req.body);
    const msg = result.added ? messages.WISHLIST_ITEM_ADDED : messages.WISHLIST_ITEM_REMOVED;
    sendSuccess(res, statusCodes.OK, msg, result);
  } catch (err) {
    next(err);
  }
};

const removeWishlistItem = async (req, res, next) => {
  try {
    const wishlist = await wishlistService.removeWishlistItem(req.user.userId, req.body);
    sendSuccess(res, statusCodes.OK, messages.WISHLIST_ITEM_REMOVED, { wishlist });
  } catch (err) {
    next(err);
  }
};

const clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await wishlistService.clearWishlist(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.WISHLIST_CLEARED, { wishlist });
  } catch (err) {
    next(err);
  }
};

const moveToCart = async (req, res, next) => {
  try {
    const result = await wishlistService.moveToCart(req.user.userId, req.body);
    sendSuccess(res, statusCodes.OK, messages.MOVED_TO_CART, result);
  } catch (err) {
    next(err);
  }
};

const moveAllToCart = async (req, res, next) => {
  try {
    const result = await wishlistService.moveAllToCart(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.ALL_MOVED_TO_CART, result);
  } catch (err) {
    next(err);
  }
};

module.exports = { getWishlist, toggleWishlist, removeWishlistItem, clearWishlist, moveToCart, moveAllToCart };
