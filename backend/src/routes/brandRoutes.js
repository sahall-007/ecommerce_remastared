const express = require('express');
const router = express.Router();
const { getBrands } = require('../controllers/brandController');

// Public route for dropdowns
router.get('/', getBrands);

module.exports = router;
