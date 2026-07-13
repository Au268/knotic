const express = require('express');
const { signupUser, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public routes
router.post('/signup', signupUser);
router.post('/login', loginUser);

// Protected routes (requires authMiddleware's protect function)
router.get('/me', protect, getMe);

module.exports = router;
