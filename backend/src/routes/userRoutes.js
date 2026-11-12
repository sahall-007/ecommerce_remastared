const express = require('express');
const router = express.Router();
const { authenticate, requireAuth } = require('../middlewares/auth');
const {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  changePassword,
} = require('../controllers/userController');

router.use(authenticate, requireAuth);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/address', addAddress);
router.put('/address/:addressId', updateAddress);
router.delete('/address/:addressId', deleteAddress);
router.put('/change-password', changePassword);

module.exports = router;
