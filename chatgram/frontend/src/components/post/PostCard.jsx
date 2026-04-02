import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import api from '../../utils/api'
import useAuthStore from '../../context/authStore'
import toast from 'react-hot-toast'

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuthStore()
  const [liked, setLiked] = useState(post.likes?.includes(user?._id))
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0)
  const [saved, setSaved] = useState(post.savedBy?.includes(user?._id))
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState(post.comments || [])
  const [showComments, setShowComments] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  const handleLike = async () => {
    setLiked(!liked)
    setLikeCount(liked ? likeCount - 1 : likeCount + 1)
    try {
      await api.put(`/posts/${post._id}/like`)
    } catch {
      setLiked(liked)
      setLikeCount(likeCount)
    }
  }

  const handleSave = async () => {
    setSaved(!saved)
    try {
      await api.put(`/posts/${post._id}/save`)
      toast.success(saved ? 'Post unsaved' : 'Post saved!')
    } catch {
      setSaved(saved)
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: comment })
      setComments([...comments, data.comment])
      setComment('')
    } catch {
      toast.error('Failed to post comment')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    try {
      await api.delete(`/posts/${post._id}`)
      toast.success('Post deleted')
      onDelete?.(post._id)
    } catch {
      toast.error('Failed to delete post')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card mb-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Link to={`/profile/${post.user?.username}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="gradient-ring">
            <div className="gradient-ring-inner p-0.5">
              {post.user?.profilePicture ? (
                <img src={post.user.profilePicture} className="w-9 h-9 avatar" alt="" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-bold">
                  {post.user?.name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-white flex items-center gap-1">
              {post.user?.username}
              {post.user?.isVerified && <span className="text-neon-blue text-xs">✓</span>}
            </p>
            {post.location && <p className="text-xs text-slate-500">{post.location}</p>}
          </div>
        </Link>

        {post.user?._id === user?._id && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
            >
              <MoreHorizontal size={18} />
            </button>
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -5 }}
                  className="absolute right-0 top-10 glass neon-border rounded-xl p-1 z-10 min-w-[120px]"
                >
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Image */}
      <div className="relative bg-dark-700 overflow-hidden" style={{ aspectRatio: '1' }}>
        {!imageLoaded && (
          <div className="absolute inset-0 animate-pulse bg-dark-600" />
        )}
        <img
          src={post.mediaUrl}
          alt={post.caption}
          className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
        />
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <motion.button
              className={`post-action-btn ${liked ? 'text-red-500' : ''}`}
              onClick={handleLike}
              whileTap={{ scale: 1.3 }}
            >
              <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
            </motion.button>
            <button
              className="post-action-btn"
              onClick={() => setShowComments(!showComments)}
            >
              <MessageCircle size={22} />
            </button>
            <button className="post-action-btn">
              <Share2 size={22} />
            </button>
          </div>
          <motion.button
            className={`post-action-btn ${saved ? 'text-neon-purple' : ''}`}
            onClick={handleSave}
            whileTap={{ scale: 1.2 }}
          >
            <Bookmark size={22} fill={saved ? 'currentColor' : 'none'} />
          </motion.button>
        </div>

        {/* Like count */}
        {likeCount > 0 && (
          <p className="text-sm font-semibold text-white mb-2">
            {likeCount.toLocaleString()} {likeCount === 1 ? 'like' : 'likes'}
          </p>
        )}

        {/* Caption */}
        {post.caption && (
          <p className="text-sm text-slate-300 mb-1">
            <Link to={`/profile/${post.user?.username}`} className="font-semibold text-white hover:underline mr-2">
              {post.user?.username}
            </Link>
            {post.caption}
          </p>
        )}

        {/* Comments preview */}
        {comments.length > 0 && (
          <button
            onClick={() => setShowComments(!showComments)}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors mt-1"
          >
            {showComments ? 'Hide' : `View all ${comments.length} comment${comments.length !== 1 ? 's' : ''}`}
          </button>
        )}

        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 space-y-2 max-h-40 overflow-y-auto scrollbar-none"
            >
              {comments.map((c) => (
                <div key={c._id} className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {c.user?.username?.[0]?.toUpperCase()}
                  </div>
                  <p className="text-xs text-slate-300">
                    <span className="font-semibold text-white mr-1">{c.user?.username}</span>
                    {c.text}
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Timestamp */}
        <p className="text-xs text-slate-600 mt-2">
          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
        </p>
      </div>

      {/* Comment Input */}
      <form onSubmit={handleComment} className="border-t border-white/5 px-4 py-3 flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <input
          type="text"
          placeholder="Add a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none"
        />
        {comment && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            type="submit"
            className="text-neon-purple text-sm font-semibold hover:text-purple-300 transition-colors"
          >
            Post
          </motion.button>
        )}
      </form>
    </motion.div>
  )
}
