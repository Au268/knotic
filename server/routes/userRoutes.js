const express = require('express');
const { 
  getUserProfile, 
  updateUserProfile, 
  uploadImage,
  followUser,
  getSuggestedUsers,
  searchUsers,
  changePassword,
  deleteAccount
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { uploadSingleImage } = require('../middlewares/uploadMiddleware');

const router = express.Router();

// Protected search & suggested routes (Must be declared before parameterized paths like /profile/:username to prevent route conflict)
router.get('/suggested', protect, getSuggestedUsers);
router.get('/search', protect, searchUsers);

// Public route to get any user's profile
router.get('/profile/:username', getUserProfile);

// Protected route to update authenticated user's profile
router.put('/profile', protect, updateUserProfile);

// Protected route to upload an image to Cloudinary
router.post('/upload', protect, uploadSingleImage, uploadImage);

// Protected route to follow/unfollow a user
router.post('/:id/follow', protect, followUser);

// Protected routes for password settings and deleting account
router.put('/change-password', protect, changePassword);
router.delete('/', protect, deleteAccount);

module.exports = router;
