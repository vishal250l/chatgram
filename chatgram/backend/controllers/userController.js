const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// @desc    Get user profile
// @route   GET /api/users/:username
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('followers', 'name username profilePicture isVerified')
      .populate('following', 'name username profilePicture isVerified');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const posts = await Post.find({ user: user._id, isArchived: false })
      .populate('user', 'name username profilePicture isVerified')
      .sort({ createdAt: -1 });

    res.json({ success: true, user, posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, website, profilePicture, coverPhoto, isPrivate, theme } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, website, profilePicture, coverPhoto, isPrivate, theme },
      { new: true, runValidators: true }
    );

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Follow/Unfollow user
// @route   PUT /api/users/:id/follow
const followUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself.' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found.' });

    const isFollowing = targetUser.followers.includes(req.user._id);

    if (isFollowing) {
      await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } });
    } else {
      await User.findByIdAndUpdate(req.params.id, { $push: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $push: { following: req.params.id } });

      // Notification
      const notification = await Notification.create({
        recipient: req.params.id,
        sender: req.user._id,
        type: 'follow',
        message: `${req.user.username} started following you.`,
      });

      const io = req.app.get('io');
      io.emit('receive_notification', notification);
    }

    res.json({ success: true, following: !isFollowing });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/users/search?q=query
const searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, users: [] });

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } },
      ],
      _id: { $ne: req.user._id },
    }).select('name username profilePicture bio isVerified followers').limit(20);

    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get suggested users
// @route   GET /api/users/suggestions
const getSuggestedUsers = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const following = [...user.following, req.user._id];

    const users = await User.find({
      _id: { $nin: following },
    }).select('name username profilePicture bio isVerified followers').limit(10);

    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get saved posts
// @route   GET /api/users/saved
const getSavedPosts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedPosts',
      populate: { path: 'user', select: 'name username profilePicture isVerified' },
    });

    res.json({ success: true, posts: user.savedPosts });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserProfile, updateProfile, followUser, searchUsers, getSuggestedUsers, getSavedPosts };
