const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper function to generate a JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 * @access  Public
 */
const signupUser = async (req, res) => {
  try {
    const { username, email, password, displayName } = req.body;

    // Simple validation
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please enter all fields',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long',
      });
    }

    // Check if user already exists (by email or username)
    const escapedUsername = username.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const userExists = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: { $regex: new RegExp(`^${escapedUsername}$`, 'i') } }
      ],
    });

    if (userExists) {
      const matchField = userExists.email === email.toLowerCase() ? 'Email' : 'Username';
      return res.status(400).json({
        success: false,
        error: `${matchField} is already registered`,
      });
    }

    // Create user
    const user = await User.create({
      username: username.trim(),
      email: email.toLowerCase(),
      password,
      displayName: displayName ? displayName.trim() : username.trim(),
    });

    if (user) {
      return res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          username: user.username,
          email: user.email,
          displayName: user.displayName,
          bio: user.bio,
          avatar: user.avatar,
          coverImage: user.coverImage,
          location: user.location,
          website: user.website,
          token: generateToken(user._id),
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid user data provided',
      });
    }
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Server error during signup',
    });
  }
};

/**
 * @desc    Authenticate user and get token (login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body; // 'identifier' can be username or email

    // Simple validation
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both username/email and password',
      });
    }

    // Search for user by email OR username, and explicitly select password field
    const escapedIdentifier = identifier.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { username: { $regex: new RegExp(`^${escapedIdentifier}$`, 'i') } }
      ]
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    // Verify password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName || user.username,
        bio: user.bio || '',
        avatar: user.avatar,
        coverImage: user.coverImage,
        location: user.location || '',
        website: user.website || '',
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Server error during login',
    });
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  try {
    // req.user is populated by protect middleware
    return res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving user profile',
    });
  }
};

module.exports = {
  signupUser,
  loginUser,
  getMe,
};
