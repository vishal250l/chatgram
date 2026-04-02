const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Post = require('../models/Post');
const User = require('../models/User');

router.get('/posts', protect, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ isArchived: false })
      .populate('user', 'name username profilePicture isVerified')
      .sort({ likes: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ success: true, posts });
  } catch (err) { next(err); }
});

router.get('/search', protect, async (req, res, next) => {
  try {
    const { q } = req.query;
    const posts = await Post.find({
      caption: { $regex: q, $options: 'i' },
      isArchived: false,
    })
      .populate('user', 'name username profilePicture isVerified')
      .limit(20);

    res.json({ success: true, posts });
  } catch (err) { next(err); }
});

module.exports = router;
