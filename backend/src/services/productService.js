const productRepo = require('../repositories/productRepository');
const errorMessages = require('../constants/errorMessages');
const { getPagination } = require('../utils/pagination');

const getProducts = async ({ category, brand, minPrice, maxPrice, sortBy, search, page = 1, limit = 12 }) => {
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.basePrice = {};
    if (minPrice !== undefined) filter.basePrice.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.basePrice.$lte = Number(maxPrice);
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
    ];
  }

  let sort = {};
  if (sortBy === 'price_asc') sort = { basePrice: 1 };
  else if (sortBy === 'price_desc') sort = { basePrice: -1 };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [products, total] = await Promise.all([
    productRepo.findAll(filter, sort, skip, parseInt(limit)),
    productRepo.countAll(filter),
  ]);

  return { products, pagination: getPagination(page, limit, total) };
};

const searchProducts = async (q) => {
  if (!q) return [];
  const regex = new RegExp(q, 'i');
  return productRepo.searchByQuery(regex);
};

const getProductById = async (id) => {
  const product = await productRepo.findById(id);
  if (!product || !product.isActive) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return product;
};

const getRecommended = async (id) => {
  const product = await productRepo.findById(id);
  if (!product) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return productRepo.findRecommended(product.category, id);
};

const createProduct = async (data) => {
  if (data.variants && data.variants.length > 0) {
    data.basePrice = data.variants[0].price;
  }
  return productRepo.createProduct(data);
};

const updateProduct = async (id, data) => {
  if (data.variants && data.variants.length > 0 && !data.basePrice) {
    data.basePrice = data.variants[0].price;
  }
  const product = await productRepo.updateProduct(id, data);
  if (!product) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return product;
};

const deactivateProduct = async (id) => {
  const product = await productRepo.updateProduct(id, { isActive: false });
  if (!product) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return product;
};

module.exports = { getProducts, searchProducts, getProductById, getRecommended, createProduct, updateProduct, deactivateProduct };
