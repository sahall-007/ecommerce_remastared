const express = require('express');
const router = express.Router();
const { authenticate, requireAuth } = require('../middlewares/auth');
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require('../controllers/cartController');

router.use(authenticate, requireAuth);

router.get('/', getCart);
router.post('/add', addToCart);
router.put('/update', updateCartItem);
router.delete('/item', removeCartItem);
router.delete('/clear', clearCart);

module.exports = router;
