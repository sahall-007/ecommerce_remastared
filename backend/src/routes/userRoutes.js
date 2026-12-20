const express = require('express');
const router = express.Router();
const { authenticate, requireAuth } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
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
router.put('/profile', upload.single('profileImage'), updateProfile);
router.post('/address', addAddress);
router.put('/address/:addressId', updateAddress);
router.delete('/address/:addressId', deleteAddress);
router.put('/change-password', changePassword);

module.exports = router;
