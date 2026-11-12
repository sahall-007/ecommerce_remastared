const Category = require('../models/Category');

const findActive = () => Category.find({ isActive: true }).sort({ name: 1 });

const findByName = (name) =>
  Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });

const findByNameExcludingId = (name, id) =>
  Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i'), _id: { $ne: id } });

const findById = (id) => Category.findById(id);

const findAll = (skip = 0, limit = 10) =>
  Category.find().sort({ createdAt: -1 }).skip(skip).limit(limit);

const countAll = () => Category.countDocuments();

const createCategory = (data) => Category.create(data);

const updateCategory = (id, data) =>
  Category.findByIdAndUpdate(id, data, { new: true });

const deleteCategory = (id) => Category.findByIdAndDelete(id);

module.exports = {
  findActive,
  findByName,
  findByNameExcludingId,
  findById,
  findAll,
  countAll,
  createCategory,
  updateCategory,
  deleteCategory,
};
