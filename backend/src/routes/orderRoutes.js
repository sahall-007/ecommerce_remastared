const express = require('express');
const router = express.Router();
const { authenticate, requireAuth } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const {
  placeOrder,
  getUserOrders,
  getOrderById,
  cancelOrder,
  requestReturn,
} = require('../controllers/orderController');

router.use(authenticate, requireAuth);

router.post('/', placeOrder);
router.get('/', getUserOrders);
router.get('/:id', getOrderById);
router.post('/:id/cancel', cancelOrder);
router.post('/:id/return', upload.array('photos', 5), requestReturn);

module.exports = router;
