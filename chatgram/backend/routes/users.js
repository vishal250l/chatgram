const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getUserProfile,
  updateProfile,
  followUser,
  searchUsers,
  getSuggestedUsers,
  getSavedPosts,
} = require('../controllers/userController');

router.get('/search', protect, searchUsers);
router.get('/suggestions', protect, getSuggestedUsers);
router.get('/saved', protect, getSavedPosts);
router.get('/:username', protect, getUserProfile);
router.put('/profile', protect, updateProfile);
router.put('/:id/follow', protect, followUser);

module.exports = router;
