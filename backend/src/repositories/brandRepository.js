const Brand = require('../models/Brand');

const findActive = () => Brand.find({ isActive: true }).sort({ name: 1 });

const findByName = (name) =>
  Brand.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });

const findByNameExcludingId = (name, id) =>
  Brand.findOne({ name: new RegExp(`^${name.trim()}$`, 'i'), _id: { $ne: id } });

const findById = (id) => Brand.findById(id);

const findAll = (skip = 0, limit = 10) =>
  Brand.find().sort({ createdAt: -1 }).skip(skip).limit(limit);

const countAll = () => Brand.countDocuments();

const createBrand = (data) => Brand.create(data);

const updateBrand = (id, data) =>
  Brand.findByIdAndUpdate(id, data, { new: true });

const deleteBrand = (id) => Brand.findByIdAndDelete(id);

module.exports = {
  findActive,
  findByName,
  findByNameExcludingId,
  findById,
  findAll,
  countAll,
  createBrand,
  updateBrand,
  deleteBrand,
};
