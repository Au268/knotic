const User = require('../models/User');
const cloudinary = require('cloudinary').v2;
const Notification = require('../models/Notification');

// Configure Cloudinary only if the env credentials are provided
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * @desc    Get a user's profile by username
 * @route   GET /api/users/profile/:username
 * @access  Public
 */
const getUserProfile = async (req, res) => {
  try {
    const username = req.params.username;

    // Find user by username (case-insensitive)
    const user = await User.findOne({
      username: { $regex: new RegExp(`^${username}$`, 'i') }
    }).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving user profile',
    });
  }
};

/**
 * @desc    Update current user's profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateUserProfile = async (req, res) => {
  try {
    const { displayName, bio, avatar, coverImage, location, website } = req.body;

    // Find the logged-in user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Update fields
    if (displayName !== undefined) {
      user.displayName = displayName.trim() || user.username;
    }
    if (bio !== undefined) {
      user.bio = bio;
    }
    if (avatar !== undefined) {
      user.avatar = avatar.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`;
    }
    if (coverImage !== undefined) {
      user.coverImage = coverImage.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80';
    }
    if (location !== undefined) {
      user.location = location;
    }
    if (website !== undefined) {
      user.website = website;
    }

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      data: {
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        displayName: updatedUser.displayName,
        bio: updatedUser.bio,
        avatar: updatedUser.avatar,
        coverImage: updatedUser.coverImage,
        location: updatedUser.location,
        website: updatedUser.website,
      },
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Server error updating profile',
    });
  }
};

/**
 * @desc    Upload image to Cloudinary
 * @route   POST /api/users/upload
 * @access  Private
 */
const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a file',
      });
    }

    // Check credentials
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.warn('Cloudinary credentials missing in .env. Returning temporary placeholder image.');
      // Mock upload URL for debugging/development
      return res.status(200).json({
        success: true,
        data: {
          url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
          message: 'Cloudinary credentials missing. Returned a fallback mock image.',
        },
      });
    }

    // Upload to Cloudinary using streaming (as buffer is in req.file.buffer)
    const uploadStream = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'knotic_digital' },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        stream.end(fileBuffer);
      });
    };

    const result = await uploadStream(req.file.buffer);

    return res.status(200).json({
      success: true,
      data: {
        url: result.secure_url,
      },
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Server error during image upload',
    });
  }
};

/**
 * @desc    Follow or Unfollow a user
 * @route   POST /api/users/:id/follow
 * @access  Private
 */
const followUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        error: 'You cannot follow yourself',
      });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'User to follow not found',
      });
    }

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId);
      targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId.toString());
    } else {
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
      
      // Create follow notification
      await Notification.create({
        recipient: targetUserId,
        sender: currentUserId,
        type: 'follow',
      });
    }

    await currentUser.save();
    await targetUser.save();

    return res.status(200).json({
      success: true,
      message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully',
      data: {
        isFollowing: !isFollowing,
        followersCount: targetUser.followers.length,
        followingCount: targetUser.following.length,
      },
    });
  } catch (error) {
    console.error('Error following user:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error during follow operation',
    });
  }
};

/**
 * @desc    Get suggested users to follow (Who to follow)
 * @route   GET /api/users/suggested
 * @access  Private
 */
const getSuggestedUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const currentUser = await User.findById(currentUserId);

    const excludeIds = [currentUserId, ...currentUser.following];

    const suggestions = await User.find({
      _id: { $nin: excludeIds }
    })
    .select('username displayName avatar bio')
    .limit(5);

    return res.status(200).json({
      success: true,
      data: suggestions,
    });
  } catch (error) {
    console.error('Error fetching suggested users:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error retrieving suggestions',
    });
  }
};

/**
 * @desc    Search for users by username or displayName
 * @route   GET /api/users/search
 * @access  Private
 */
const searchUsers = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query || !query.trim()) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { displayName: { $regex: query, $options: 'i' } },
      ],
    })
    .select('username displayName avatar bio')
    .limit(10);

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error('Error searching users:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error during search',
    });
  }
};

/**
 * @desc    Change user password
 * @route   PUT /api/users/change-password
 * @access  Private
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide current and new passwords',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        error: 'Incorrect current password',
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Error changing password:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error changing password',
    });
  }
};

/**
 * @desc    Delete user account and all associated data
 * @route   DELETE /api/users
 * @access  Private
 */
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;

    const Post = require('../models/Post');
    const Message = require('../models/Message');
    
    // Delete all posts, notifications, and messages associated with the user
    await Post.deleteMany({ user: userId });
    await Notification.deleteMany({ $or: [{ recipient: userId }, { sender: userId }] });
    await Message.deleteMany({ $or: [{ sender: userId }, { recipient: userId }] });
    
    // Pull the deleted user's ID from other users' follow lists
    await User.updateMany(
      { followers: userId },
      { $pull: { followers: userId } }
    );
    await User.updateMany(
      { following: userId },
      { $pull: { following: userId } }
    );

    // Delete user profile
    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error deleting account',
    });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  uploadImage,
  followUser,
  getSuggestedUsers,
  searchUsers,
  changePassword,
  deleteAccount,
};
