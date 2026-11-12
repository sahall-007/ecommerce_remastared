const categoryService = require('../services/categoryService');
const { sendSuccess } = require('../utils/responseHandler');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getActiveCategories();
    sendSuccess(res, statusCodes.OK, messages.CATEGORIES_FETCHED, { categories });
  } catch (err) {
    next(err);
  }
};

const getAdminCategories = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await categoryService.getAdminCategories(page, limit);
    sendSuccess(res, statusCodes.OK, messages.CATEGORIES_FETCHED, result);
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);
    sendSuccess(res, statusCodes.CREATED, messages.CATEGORY_CREATED, { category });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.body);
    sendSuccess(res, statusCodes.OK, messages.CATEGORY_UPDATED, { category });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await categoryService.deleteCategory(req.params.id);
    sendSuccess(res, statusCodes.OK, messages.CATEGORY_DELETED, { category });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
