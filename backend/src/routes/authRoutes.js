const express = require('express');
const router = express.Router();
const Joi = require('joi');
const validate = require('../middlewares/validate');
const {
  register,
  login,
  guest,
  refresh,
  logout,
  githubAuth,
  githubCallback,
} = require('../controllers/authController');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/guest', guest);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/github', githubAuth);
router.get('/github/callback', githubCallback);

module.exports = router;
