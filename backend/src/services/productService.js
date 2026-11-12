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

const getAdminProducts = async ({ category, brand, search, page = 1, limit = 10 }) => {
  const filter = {};
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
    ];
  }
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [products, total] = await Promise.all([
    productRepo.findAll(filter, { createdAt: -1 }, skip, parseInt(limit, 10)),
    productRepo.countAll(filter),
  ]);

  return {
    products: products.map((p) => ({
      _id: p._id,
      name: p.name,
      description: p.description,
      image: p.images && p.images[0] ? p.images[0] : '',
      images: p.images || [],
      stock:
        p.stock !== undefined && p.stock !== null
          ? p.stock
          : p.variants
          ? p.variants.reduce((acc, v) => acc + (v.stock || 0), 0)
          : 0,
      soldCount: p.soldCount || 0,
      brand: p.brand,
      category: p.category,
      price: p.basePrice,
      basePrice: p.basePrice,
      variants: p.variants || [],
      isActive: p.isActive,
      createdAt: p.createdAt,
    })),
    pagination: getPagination(page, limit, total),
  };
};

const createProduct = async (data) => {
  if (data.variants && data.variants.length > 0) {
    if (!data.basePrice) data.basePrice = data.variants[0].price;
    if (data.stock === undefined || data.stock === null) {
      data.stock = data.variants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
    }
  }
  if (data.images && data.images.length > 5) {
    const err = new Error(errorMessages.MAX_IMAGES_EXCEEDED);
    err.statusCode = 400;
    throw err;
  }
  return productRepo.createProduct(data);
};

const updateProduct = async (id, data) => {
  if (data.variants && data.variants.length > 0 && !data.basePrice) {
    data.basePrice = data.variants[0].price;
  }
  if (data.variants && data.variants.length > 0 && (data.stock === undefined || data.stock === null)) {
    data.stock = data.variants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
  }
  if (data.images && data.images.length > 5) {
    const err = new Error(errorMessages.MAX_IMAGES_EXCEEDED);
    err.statusCode = 400;
    throw err;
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

const deleteProduct = async (id) => {
  const product = await productRepo.deleteProduct(id);
  if (!product) {
    const err = new Error(errorMessages.PRODUCT_NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }
  return product;
};

module.exports = {
  getProducts,
  getAdminProducts,
  searchProducts,
  getProductById,
  getRecommended,
  createProduct,
  updateProduct,
  deactivateProduct,
  deleteProduct,
};
