const Wishlist = require('../models/Wishlist');

const findByUser = (userId) =>
  Wishlist.findOne({ user: userId }).populate(
    'items.product',
    'name images basePrice category brand variants isActive stock'
  );

const findByUserRaw = (userId) => Wishlist.findOne({ user: userId });

const upsertWishlist = (userId) =>
  Wishlist.findOneAndUpdate({ user: userId }, {}, { upsert: true, new: true });

const save = (wishlist) => wishlist.save();

const clearWishlist = (userId) =>
  Wishlist.findOneAndUpdate({ user: userId }, { items: [] }, { new: true });

module.exports = { findByUser, findByUserRaw, upsertWishlist, save, clearWishlist };
