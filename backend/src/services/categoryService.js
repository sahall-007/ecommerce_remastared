const categoryRepo = require('../repositories/categoryRepository');
const Product = require('../models/Product');
const errorMessages = require('../constants/errorMessages');
const { getPagination } = require('../utils/pagination');

const getActiveCategories = async () => {
  return categoryRepo.findActive();
};

const getAdminCategories = async (page = 1, limit = 10) => {
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [categories, total] = await Promise.all([
    categoryRepo.findAll(skip, parseInt(limit, 10)),
    categoryRepo.countAll(),
  ]);

  const categoriesWithCount = await Promise.all(
    categories.map(async (cat) => {
      const productCount = await Product.countDocuments({
        category: new RegExp(`^${cat.name}$`, 'i'),
      });
      return {
        ...cat.toObject(),
        productCount,
      };
    })
  );

  return {
    categories: categoriesWithCount,
    pagination: getPagination(page, limit, total),
  };
};

const createCategory = async ({ name, description = '', isActive = true }) => {
  const trimmedName = name.trim();
  const existing = await categoryRepo.findByName(trimmedName);
  if (existing) {
    const err = new Error(errorMessages.CATEGORY_EXISTS);
    err.statusCode = 409;
    throw err;
  }
  return categoryRepo.createCategory({
    name: trimmedName,
    description: description.trim(),
    isActive,
  });
};

const updateCategory = async (id, { name, description, isActive }) => {
  const category = await categoryRepo.findById(id);
  if (!category) {
    const err = new Error(errorMessages.CATEGORY_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};
  if (name !== undefined) {
    const trimmedName = name.trim();
    const existing = await categoryRepo.findByNameExcludingId(trimmedName, id);
    if (existing) {
      const err = new Error(errorMessages.CATEGORY_EXISTS);
      err.statusCode = 409;
      throw err;
    }
    updateData.name = trimmedName;
  }
  if (description !== undefined) {
    updateData.description = description.trim();
  }
  if (isActive !== undefined) {
    updateData.isActive = isActive;
  }

  return categoryRepo.updateCategory(id, updateData);
};

const deleteCategory = async (id) => {
  const category = await categoryRepo.findById(id);
  if (!category) {
    const err = new Error(errorMessages.CATEGORY_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  category.isActive = false;
  await category.save();
  return category;
};

module.exports = {
  getActiveCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
