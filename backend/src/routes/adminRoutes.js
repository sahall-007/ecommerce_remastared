const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, requireAdmin } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/upload');

const {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const {
  getAdminBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} = require('../controllers/brandController');

const { getAdminUsers, blockUser } = require('../controllers/userController');
const { getAllOrders, updateOrderStatus, processReturn } = require('../controllers/orderController');

// All admin routes require authentication and admin role
router.use(authenticate, requireAdmin);

// ─── Validation Schemas ───────────────────────────────────────────────────────
const categorySchema = Joi.object({
  name: Joi.string().trim().min(2).required(),
  description: Joi.string().allow('', null).optional(),
  isActive: Joi.boolean().optional(),
});

const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).optional(),
  description: Joi.string().allow('', null).optional(),
  isActive: Joi.boolean().optional(),
});

const brandSchema = Joi.object({
  name: Joi.string().trim().min(2).required(),
  description: Joi.string().allow('', null).optional(),
  isActive: Joi.boolean().optional(),
});

const updateBrandSchema = Joi.object({
  name: Joi.string().trim().min(2).optional(),
  description: Joi.string().allow('', null).optional(),
  isActive: Joi.boolean().optional(),
});

// ─── Direct Image Upload (Multer) ───────────────────────────────────────────
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file uploaded' });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    message: 'Image uploaded successfully',
    url: imageUrl,
    data: { url: imageUrl },
  });
});

// ─── Product Management ──────────────────────────────────────────────────────
router.get('/products', getAdminProducts);
router.post('/products', upload.any(), createProduct);
router.put('/products/:id', upload.any(), updateProduct);
router.delete('/products/:id', deleteProduct);

// ─── Category Management ─────────────────────────────────────────────────────
router.get('/categories', getAdminCategories);
router.post('/categories', validate(categorySchema), createCategory);
router.put('/categories/:id', validate(updateCategorySchema), updateCategory);
router.delete('/categories/:id', deleteCategory);

// ─── Brand Management ────────────────────────────────────────────────────────
router.get('/brands', getAdminBrands);
router.post('/brands', validate(brandSchema), createBrand);
router.put('/brands/:id', validate(updateBrandSchema), updateBrand);
router.delete('/brands/:id', deleteBrand);

// ─── User Management ─────────────────────────────────────────────────────────
router.get('/users', getAdminUsers);
router.patch('/users/:id/block', blockUser);

// ─── Order Management ────────────────────────────────────────────────────────
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/return', processReturn);

module.exports = router;
