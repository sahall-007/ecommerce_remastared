const brandService = require('../services/brandService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getBrands = async (req, res, next) => {
  try {
    const brands = await brandService.getActiveBrands();
    sendSuccess(res, statusCodes.OK, messages.BRANDS_FETCHED, { brands });
  } catch (err) {
    next(err);
  }
};

const getAdminBrands = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await brandService.getAdminBrands(page, limit);
    sendSuccess(res, statusCodes.OK, messages.BRANDS_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

const createBrand = async (req, res, next) => {
  try {
    const brand = await brandService.createBrand(req.body);
    sendSuccess(res, statusCodes.CREATED, messages.BRAND_CREATED, { brand });
  } catch (err) {
    next(err);
  }
};

const updateBrand = async (req, res, next) => {
  try {
    const brand = await brandService.updateBrand(req.params.id, req.body);
    sendSuccess(res, statusCodes.OK, messages.BRAND_UPDATED, { brand });
  } catch (err) {
    next(err);
  }
};

const deleteBrand = async (req, res, next) => {
  try {
    const brand = await brandService.deleteBrand(req.params.id);
    sendSuccess(res, statusCodes.OK, messages.BRAND_DELETED, { brand });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBrands,
  getAdminBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
