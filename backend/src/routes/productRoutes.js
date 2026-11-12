const express = require('express');
const router = express.Router();
const { getProducts, searchProducts, getProductById, getRecommended } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/:id/recommended', getRecommended);
router.get('/:id', getProductById);

module.exports = router;
