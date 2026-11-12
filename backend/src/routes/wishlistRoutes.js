const express = require('express');
const router = express.Router();
const { authenticate, requireAuth } = require('../middlewares/auth');
const {
  getWishlist,
  toggleWishlist,
  removeWishlistItem,
  clearWishlist,
  moveToCart,
  moveAllToCart,
} = require('../controllers/wishlistController');

router.use(authenticate, requireAuth);

router.get('/', getWishlist);
router.post('/toggle', toggleWishlist);
router.post('/move-to-cart', moveToCart);
router.post('/move-all-to-cart', moveAllToCart);
router.delete('/item', removeWishlistItem);
router.delete('/clear', clearWishlist);

module.exports = router;
