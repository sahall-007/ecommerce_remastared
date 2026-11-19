const Order = require('../models/Order');

const createOrder = (data) => Order.create(data);

const findByUser = (userId) =>
  Order.find({ user: userId }).sort({ createdAt: -1 });

const findById = (id) => Order.findById(id);

const findByIdAndUser = (id, userId) => Order.findOne({ _id: id, user: userId });

const findAllOrders = (skip, limit, query = {}) =>
  Order.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('user', 'name email');

const countOrders = (query = {}) => Order.countDocuments(query);

const save = (order) => order.save();

module.exports = {
  createOrder,
  findByUser,
  findById,
  findByIdAndUser,
  findAllOrders,
  countOrders,
  save,
};
