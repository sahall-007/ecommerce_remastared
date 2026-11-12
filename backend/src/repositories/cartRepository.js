const Cart = require('../models/Cart');

const findByUser = (userId) =>
  Cart.findOne({ user: userId }).populate('items.product', 'name images basePrice');

const findByUserRaw = (userId) => Cart.findOne({ user: userId });

const upsertCart = (userId) =>
  Cart.findOneAndUpdate({ user: userId }, {}, { upsert: true, new: true });

const save = (cart) => cart.save();

const clearCart = (userId) => Cart.findOneAndUpdate({ user: userId }, { items: [] }, { new: true });

module.exports = { findByUser, findByUserRaw, upsertCart, save, clearCart };
