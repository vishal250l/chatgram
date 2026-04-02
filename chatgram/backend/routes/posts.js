const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createPost, getFeed, getPost, likePost,
  commentPost, deletePost, savePost, getUserPosts,
} = require('../controllers/postController');

router.post('/', protect, createPost);
router.get('/feed', protect, getFeed);
router.get('/user/:userId', protect, getUserPosts);
router.get('/:id', protect, getPost);
router.put('/:id/like', protect, likePost);
router.post('/:id/comment', protect, commentPost);
router.delete('/:id', protect, deletePost);
router.put('/:id/save', protect, savePost);

module.exports = router;
