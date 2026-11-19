const Product = require('../models/Product');

const findAll = (filter, sort, skip, limit) =>
  Product.find(filter).sort(sort).skip(skip).limit(limit);

const countAll = (filter) => Product.countDocuments(filter);

const findById = (id) => Product.findById(id);

const searchByQuery = (regex) =>
  Product.find({ isActive: true, $or: [{ name: regex }, { brand: regex }] })
    .select('_id name images basePrice category')
    .limit(8);

const findRecommended = (category, excludeId) =>
  Product.find({ isActive: true, category, _id: { $ne: excludeId } }).limit(6);

const createProduct = (data) => Product.create(data);

const updateProduct = (id, data) => Product.findByIdAndUpdate(id, data, { new: true });

const deleteProduct = (id) => Product.findByIdAndDelete(id);

const save = (product) => product.save();

module.exports = {
  findAll,
  countAll,
  findById,
  searchByQuery,
  findRecommended,
  createProduct,
  updateProduct,
  deleteProduct,
  save,
};
