const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Create post
// @route   POST /api/posts
const createPost = async (req, res, next) => {
  try {
    const { caption, mediaUrl, mediaType, location, tags } = req.body;

    const post = await Post.create({
      user: req.user._id,
      mediaUrl,
      mediaType: mediaType || 'image',
      caption,
      location,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
    });

    // Add post to user's posts array
    await User.findByIdAndUpdate(req.user._id, { $push: { posts: post._id } });

    const populatedPost = await Post.findById(post._id)
      .populate('user', 'name username profilePicture isVerified');

    res.status(201).json({ success: true, post: populatedPost });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feed posts (following users)
// @route   GET /api/posts/feed
const getFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user._id);
    const following = [...user.following, req.user._id];

    const posts = await Post.find({
      user: { $in: following },
      isArchived: false,
    })
      .populate('user', 'name username profilePicture isVerified')
      .populate('comments.user', 'name username profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments({
      user: { $in: following },
      isArchived: false,
    });

    res.json({
      success: true,
      posts,
      hasMore: skip + posts.length < total,
      page,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'name username profilePicture isVerified')
      .populate('comments.user', 'name username profilePicture isVerified');

    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    res.json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @desc    Like/Unlike post
// @route   PUT /api/posts/:id/like
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      await Post.findByIdAndUpdate(req.params.id, { $pull: { likes: req.user._id } });
    } else {
      await Post.findByIdAndUpdate(req.params.id, { $push: { likes: req.user._id } });

      // Send notification
      if (post.user.toString() !== req.user._id.toString()) {
        const notification = await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: 'like',
          post: post._id,
          message: `${req.user.username} liked your post.`,
        });

        const io = req.app.get('io');
        io.emit('receive_notification', notification);
      }
    }

    res.json({ success: true, liked: !isLiked });
  } catch (error) {
    next(error);
  }
};

// @desc    Comment on post
// @route   POST /api/posts/:id/comment
const commentPost = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text required.' });

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            user: req.user._id,
            text,
          },
        },
      },
      { new: true }
    ).populate('comments.user', 'name username profilePicture isVerified');

    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    const newComment = post.comments[post.comments.length - 1];

    // Send notification
    if (post.user.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
        message: `${req.user.username} commented: "${text.slice(0, 50)}"`,
      });

      const io = req.app.get('io');
      io.emit('receive_notification', notification);
    }

    res.json({ success: true, comment: newComment });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await post.deleteOne();
    await User.findByIdAndUpdate(req.user._id, { $pull: { posts: post._id } });

    res.json({ success: true, message: 'Post deleted.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Unsave post
// @route   PUT /api/posts/:id/save
const savePost = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const isSaved = user.savedPosts.includes(req.params.id);

    if (isSaved) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { savedPosts: req.params.id } });
      await Post.findByIdAndUpdate(req.params.id, { $pull: { savedBy: req.user._id } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $push: { savedPosts: req.params.id } });
      await Post.findByIdAndUpdate(req.params.id, { $push: { savedBy: req.user._id } });
    }

    res.json({ success: true, saved: !isSaved });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user posts
// @route   GET /api/posts/user/:userId
const getUserPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ user: req.params.userId, isArchived: false })
      .populate('user', 'name username profilePicture isVerified')
      .sort({ createdAt: -1 });

    res.json({ success: true, posts });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, getFeed, getPost, likePost, commentPost, deletePost, savePost, getUserPosts };
