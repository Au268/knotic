const express = require('express');
const {
  createPost,
  getPosts,
  getUserPosts,
  likePost,
  commentOnPost,
  deletePost,
  getUserLikedPosts,
  getUserCommentedPosts,
  getTrendingTags,
  getPostsByHashtag,
} = require('../controllers/postController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Get all posts / Create a post
router.route('/')
  .post(protect, createPost)
  .get(protect, getPosts);

// Get trending hashtags
router.get('/trending-tags', protect, getTrendingTags);

// Get posts by hashtag
router.get('/hashtag/:tag', protect, getPostsByHashtag);

// Get specific user's posts
router.get('/user/:username', protect, getUserPosts);

// Get specific user's liked posts
router.get('/user/:username/likes', protect, getUserLikedPosts);

// Get specific user's commented posts
router.get('/user/:username/comments', protect, getUserCommentedPosts);

// Delete post
router.delete('/:id', protect, deletePost);

// Like / unlike post
router.post('/:id/like', protect, likePost);

// Comment on post
router.post('/:id/comment', protect, commentOnPost);

module.exports = router;
