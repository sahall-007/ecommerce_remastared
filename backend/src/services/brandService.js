const brandRepo = require('../repositories/brandRepository');
const Product = require('../models/Product');
const errorMessages = require('../constants/errorMessages');
const { getPagination } = require('../utils/pagination');

const getActiveBrands = async () => {
  return brandRepo.findActive();
};

const getAdminBrands = async (page = 1, limit = 10) => {
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [brands, total] = await Promise.all([
    brandRepo.findAll(skip, parseInt(limit, 10)),
    brandRepo.countAll(),
  ]);

  const brandsWithCount = await Promise.all(
    brands.map(async (brand) => {
      const productCount = await Product.countDocuments({
        brand: new RegExp(`^${brand.name}$`, 'i'),
      });
      return {
        ...brand.toObject(),
        productCount,
      };
    })
  );

  return {
    brands: brandsWithCount,
    pagination: getPagination(page, limit, total),
  };
};

const createBrand = async ({ name, description = '', isActive = true }) => {
  const trimmedName = name.trim();
  const existing = await brandRepo.findByName(trimmedName);
  if (existing) {
    const err = new Error(errorMessages.BRAND_EXISTS);
    err.statusCode = 409;
    throw err;
  }
  return brandRepo.createBrand({
    name: trimmedName,
    description: description.trim(),
    isActive,
  });
};

const updateBrand = async (id, { name, description, isActive }) => {
  const brand = await brandRepo.findById(id);
  if (!brand) {
    const err = new Error(errorMessages.BRAND_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};
  if (name !== undefined) {
    const trimmedName = name.trim();
    const existing = await brandRepo.findByNameExcludingId(trimmedName, id);
    if (existing) {
      const err = new Error(errorMessages.BRAND_EXISTS);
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

  return brandRepo.updateBrand(id, updateData);
};

const deleteBrand = async (id) => {
  const brand = await brandRepo.findById(id);
  if (!brand) {
    const err = new Error(errorMessages.BRAND_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  brand.isActive = false;
  await brand.save();
  return brand;
};

module.exports = {
  getActiveBrands,
  getAdminBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
