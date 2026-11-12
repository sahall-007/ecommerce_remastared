const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const categoryRoutes = require('./categoryRoutes');
const brandRoutes = require('./brandRoutes');
const cartRoutes = require('./cartRoutes');
const wishlistRoutes = require('./wishlistRoutes');
const orderRoutes = require('./orderRoutes');
const walletRoutes = require('./walletRoutes');
const userRoutes = require('./userRoutes');
const adminRoutes = require('./adminRoutes');

// Direct upload endpoint: POST /api/upload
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

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/brands', brandRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/wallet', walletRoutes);
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
