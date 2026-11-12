const express = require('express');
const router = express.Router();
const { authenticate, requireAuth } = require('../middlewares/auth');
const { getWallet } = require('../controllers/walletController');

router.use(authenticate, requireAuth);
router.get('/', getWallet);

module.exports = router;
