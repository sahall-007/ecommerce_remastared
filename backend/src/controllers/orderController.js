const orderService = require('../services/orderService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const placeOrder = async (req, res, next) => {
  try {
    const order = await orderService.placeOrder(req.user.userId, req.body);
    sendSuccess(res, statusCodes.CREATED, messages.ORDER_PLACED, { order });
  } catch (err) {
    next(err);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getUserOrders(req.user.userId);
    sendSuccess(res, statusCodes.OK, messages.ORDERS_FETCHED, { orders });
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.user.userId, req.params.id);
    sendSuccess(res, statusCodes.OK, messages.ORDER_FETCHED, { order });
  } catch (err) {
    next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(req.user.userId, req.params.id, req.body);
    sendSuccess(res, statusCodes.OK, messages.ORDER_CANCELLED, { order });
  } catch (err) {
    next(err);
  }
};

const requestReturn = async (req, res, next) => {
  try {
    const uploadedPhotos = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const existingPhotos = Array.isArray(req.body.photos)
      ? req.body.photos
      : req.body.photos
      ? [req.body.photos]
      : [];
    const allPhotos = [...uploadedPhotos, ...existingPhotos];

    const order = await orderService.requestReturn(req.user.userId, req.params.id, {
      reason: req.body.reason,
      photos: allPhotos,
    });
    sendSuccess(res, statusCodes.OK, messages.RETURN_REQUESTED, { order });
  } catch (err) {
    next(err);
  }
};

// Admin
const getAllOrders = async (req, res, next) => {
  try {
    const { page, limit, status, search } = req.query;
    const result = await orderService.getAllOrders(page, limit, status, search);
    sendSuccess(res, statusCodes.OK, messages.ORDERS_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body);
    sendSuccess(res, statusCodes.OK, messages.ORDER_STATUS_UPDATED, { order });
  } catch (err) {
    next(err);
  }
};

const processReturn = async (req, res, next) => {
  try {
    const order = await orderService.processReturn(req.params.id, req.body);
    sendSuccess(res, statusCodes.OK, messages.RETURN_PROCESSED, { order });
  } catch (err) {
    next(err);
  }
};

module.exports = { placeOrder, getUserOrders, getOrderById, cancelOrder, requestReturn, getAllOrders, updateOrderStatus, processReturn };
