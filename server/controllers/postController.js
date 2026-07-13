const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

/**
 * @desc    Create a new post
 * @route   POST /api/posts
 * @access  Private
 */
const createPost = async (req, res) => {
  try {
    const { content, image } = req.body;

    if (!content && !image) {
      return res.status(400).json({
        success: false,
        error: 'Please provide either text content or an image for your post',
      });
    }

    const post = await Post.create({
      user: req.user._id,
      content: content || '',
      image: image || '',
    });

    // Populate user details for immediate display
    const populatedPost = await Post.findById(post._id)
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(201).json({
      success: true,
      data: populatedPost,
    });
  } catch (error) {
    console.error('Error creating post:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Server error creating post',
    });
  }
};

/**
 * @desc    Get all posts (global feed)
 * @route   GET /api/posts
 * @access  Private
 */
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving posts',
    });
  }
};

/**
 * @desc    Get posts by a specific user
 * @route   GET /api/posts/user/:username
 * @access  Private
 */
const getUserPosts = async (req, res) => {
  try {
    const username = req.params.username;

    // Find the user by username (case-insensitive)
    const user = await User.findOne({
      username: { $regex: new RegExp(`^${username}$`, 'i') },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const posts = await Post.find({ user: user._id })
      .sort({ createdAt: -1 })
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error('Error fetching user posts:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving user posts',
    });
  }
};

/**
 * @desc    Toggle like / unlike on a post
 * @route   POST /api/posts/:id/like
 * @access  Private
 */
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    // Check if the post is already liked by this user
    const likeIndex = post.likes.indexOf(req.user._id);

    if (likeIndex > -1) {
      // User already liked it, so unlike (remove from array)
      post.likes.splice(likeIndex, 1);
    } else {
      // Like the post (add user ID to array)
      post.likes.push(req.user._id);
      
      // Create notification if liking someone else's post
      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: 'like',
          post: post._id,
        });
      }
    }

    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      data: populatedPost,
    });
  } catch (error) {
    console.error('Error liking post:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error toggle liking post',
    });
  }
};

/**
 * @desc    Add a comment to a post
 * @route   POST /api/posts/:id/comment
 * @access  Private
 */
const commentOnPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Comment content cannot be empty',
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    // Create the new comment object
    const newComment = {
      user: req.user._id,
      content: content.trim(),
    };

    post.comments.push(newComment);
    await post.save();

    // Create notification if commenting on someone else's post
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
      });
    }

    // Populate user fields on the returned post
    const populatedPost = await Post.findById(post._id)
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(201).json({
      success: true,
      data: populatedPost,
    });
  } catch (error) {
    console.error('Error commenting on post:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error adding comment',
    });
  }
};

/**
 * @desc    Delete a post
 * @route   DELETE /api/posts/:id
 * @access  Private
 */
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this post',
      });
    }

    // Delete post from database
    await Post.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting post:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error deleting post',
    });
  }
};

/**
 * @desc    Get posts liked by a specific user
 * @route   GET /api/posts/user/:username/likes
 * @access  Private
 */
const getUserLikedPosts = async (req, res) => {
  try {
    const username = req.params.username;
    const user = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const posts = await Post.find({ likes: user._id })
      .sort({ createdAt: -1 })
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error('Error fetching liked posts:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving liked posts',
    });
  }
};

/**
 * @desc    Get posts commented on by a specific user
 * @route   GET /api/posts/user/:username/comments
 * @access  Private
 */
const getUserCommentedPosts = async (req, res) => {
  try {
    const username = req.params.username;
    const user = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const posts = await Post.find({ 'comments.user': user._id })
      .sort({ createdAt: -1 })
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error('Error fetching commented posts:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving commented posts',
    });
  }
};

/**
 * @desc    Get top trending tags aggregated from post content
 * @route   GET /api/posts/trending-tags
 * @access  Private
 */
const getTrendingTags = async (req, res) => {
  try {
    const posts = await Post.find().select('content');
    const tagCounts = {};

    posts.forEach(post => {
      if (post.content) {
        const hashtags = post.content.match(/#[a-zA-Z0-9_]+/g);
        if (hashtags) {
          hashtags.forEach(tag => {
            const cleanedTag = tag.trim();
            tagCounts[cleanedTag] = (tagCounts[cleanedTag] || 0) + 1;
          });
        }
      }
    });

    const sortedTags = Object.entries(tagCounts)
      .map(([tag, count]) => ({
        category: 'Trending Topics',
        tag,
        posts: `${count} Post${count > 1 ? 's' : ''}`
      }))
      .sort((a, b) => {
        const countA = parseInt(a.posts);
        const countB = parseInt(b.posts);
        return countB - countA;
      })
      .slice(0, 10);

    return res.status(200).json({
      success: true,
      data: sortedTags,
    });
  } catch (error) {
    console.error('Error getting trending tags:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving trending tags',
    });
  }
};

/**
 * @desc    Get posts by a hashtag tag
 * @route   GET /api/posts/hashtag/:tag
 * @access  Private
 */
const getPostsByHashtag = async (req, res) => {
  try {
    const tag = req.params.tag;
    const escapedTag = tag.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const posts = await Post.find({
      content: { $regex: `#${escapedTag}`, $options: 'i' }
    })
    .sort({ createdAt: -1 })
    .populate('user', 'username displayName avatar')
    .populate('comments.user', 'username displayName avatar');

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error('Error fetching posts by tag:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving posts by tag',
    });
  }
};

module.exports = {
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
};
