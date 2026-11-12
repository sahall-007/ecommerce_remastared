const productService = require('../services/productService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getProducts = async (req, res, next) => {
  try {
    const result = await productService.getProducts(req.query);
    sendSuccess(res, statusCodes.OK, messages.PRODUCTS_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

const searchProducts = async (req, res, next) => {
  try {
    const products = await productService.searchProducts(req.query.q);
    sendSuccess(res, statusCodes.OK, messages.SEARCH_SUCCESS, { products });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    sendSuccess(res, statusCodes.OK, messages.PRODUCT_FETCHED, { product });
  } catch (err) {
    next(err);
  }
};

const getRecommended = async (req, res, next) => {
  try {
    const products = await productService.getRecommended(req.params.id);
    sendSuccess(res, statusCodes.OK, messages.RECOMMENDED_FETCHED, { products });
  } catch (err) {
    next(err);
  }
};

const getAdminProducts = async (req, res, next) => {
  try {
    const result = await productService.getAdminProducts(req.query);
    sendSuccess(res, statusCodes.OK, messages.PRODUCTS_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((f) => `/uploads/${f.filename}`);
    } else if (data.images) {
      if (Array.isArray(data.images)) {
        images = data.images;
      } else if (typeof data.images === 'string') {
        try {
          const parsed = JSON.parse(data.images);
          images = Array.isArray(parsed) ? parsed : [parsed];
        } catch {
          images = [data.images];
        }
      }
    }
    data.images = images;
    if (typeof data.variants === 'string') {
      try {
        data.variants = JSON.parse(data.variants);
      } catch {}
    }
    if (data.variants && Array.isArray(data.variants)) {
      data.variants = data.variants.map((v) => {
        if (typeof v.images === 'string') {
          try {
            v.images = JSON.parse(v.images);
          } catch {
            v.images = [v.images];
          }
        }
        return v;
      });
    }
    if (typeof data.tags === 'string') data.tags = JSON.parse(data.tags);
    if (data.price !== undefined && data.basePrice === undefined) data.basePrice = Number(data.price);
    if (data.stock !== undefined) data.stock = Number(data.stock);

    const product = await productService.createProduct(data);
    sendSuccess(res, statusCodes.CREATED, messages.PRODUCT_CREATED, { product });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.files && req.files.length > 0) {
      data.images = req.files.map((f) => `/uploads/${f.filename}`);
    } else if (data.images !== undefined) {
      if (Array.isArray(data.images)) {
        // Keep array
      } else if (typeof data.images === 'string') {
        try {
          const parsed = JSON.parse(data.images);
          data.images = Array.isArray(parsed) ? parsed : [parsed];
        } catch {
          data.images = [data.images];
        }
      }
    }
    if (typeof data.variants === 'string') {
      try {
        data.variants = JSON.parse(data.variants);
      } catch {}
    }
    if (data.variants && Array.isArray(data.variants)) {
      data.variants = data.variants.map((v) => {
        if (typeof v.images === 'string') {
          try {
            v.images = JSON.parse(v.images);
          } catch {
            v.images = [v.images];
          }
        }
        return v;
      });
    }
    if (typeof data.tags === 'string') data.tags = JSON.parse(data.tags);
    if (data.price !== undefined && data.basePrice === undefined) data.basePrice = Number(data.price);
    if (data.stock !== undefined) data.stock = Number(data.stock);

    const product = await productService.updateProduct(req.params.id, data);
    sendSuccess(res, statusCodes.OK, messages.PRODUCT_UPDATED, { product });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await productService.deleteProduct(req.params.id);
    sendSuccess(res, statusCodes.OK, messages.PRODUCT_DELETED, { product });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  getAdminProducts,
  searchProducts,
  getProductById,
  getRecommended,
  createProduct,
  updateProduct,
  deleteProduct,
};
