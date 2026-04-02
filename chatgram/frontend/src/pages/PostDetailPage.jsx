import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, MessageCircle, Bookmark, Share2, ArrowLeft, Loader2, Send } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import toast from 'react-hot-toast'

export default function PostDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [saved, setSaved] = useState(false)
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])

  useEffect(() => {
    api.get(`/posts/${id}`)
      .then(({ data }) => {
        setPost(data.post)
        setLiked(data.post.likes?.includes(user?._id))
        setLikeCount(data.post.likes?.length || 0)
        setSaved(data.post.savedBy?.includes(user?._id))
        setComments(data.post.comments || [])
      })
      .catch(() => toast.error('Post not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleLike = async () => {
    setLiked(!liked)
    setLikeCount(liked ? likeCount - 1 : likeCount + 1)
    await api.put(`/posts/${id}/like`).catch(() => { setLiked(liked); setLikeCount(likeCount) })
  }

  const handleSave = async () => {
    setSaved(!saved)
    await api.put(`/posts/${id}/save`).catch(() => setSaved(saved))
    toast.success(saved ? 'Unsaved' : 'Saved!')
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    try {
      const { data } = await api.post(`/posts/${id}/comment`, { text: comment })
      setComments(prev => [...prev, data.comment])
      setComment('')
    } catch {
      toast.error('Failed to post comment')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 size={32} className="animate-spin text-neon-purple" />
    </div>
  )

  if (!post) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-slate-500">Post not found</p>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        Back
      </button>

      <div className="card overflow-hidden md:flex">
        {/* Image */}
        <div className="md:w-1/2 bg-dark-800">
          <div className="aspect-square">
            <img src={post.mediaUrl} alt={post.caption} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Details */}
        <div className="md:w-1/2 flex flex-col">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-white/10">
            <Link to={`/profile/${post.user?.username}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="gradient-ring p-0.5">
                <div className="gradient-ring-inner p-0.5">
                  {post.user?.profilePicture ? (
                    <img src={post.user.profilePicture} className="w-9 h-9 avatar" alt="" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-sm">
                      {post.user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <p className="font-semibold text-white text-sm flex items-center gap-1">
                  {post.user?.username}
                  {post.user?.isVerified && <span className="text-neon-blue text-xs">✓</span>}
                </p>
                {post.location && <p className="text-xs text-slate-500">{post.location}</p>}
              </div>
            </Link>
          </div>

          {/* Comments */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none max-h-80 md:max-h-none">
            {/* Caption */}
            {post.caption && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex-shrink-0 flex items-center justify-center text-xs font-bold">
                  {post.user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm text-slate-300">
                    <span className="font-semibold text-white mr-2">{post.user?.username}</span>
                    {post.caption}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            )}

            {comments.map((c) => (
              <motion.div
                key={c._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-3"
              >
                {c.user?.profilePicture ? (
                  <img src={c.user.profilePicture} className="w-8 h-8 rounded-full object-cover flex-shrink-0" alt="" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-dark-600 flex-shrink-0 flex items-center justify-center text-xs font-bold">
                    {c.user?.username?.[0]?.toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm text-slate-300">
                    <span className="font-semibold text-white mr-2">{c.user?.username}</span>
                    {c.text}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="border-t border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.button
                  className={`post-action-btn ${liked ? 'text-red-500' : ''}`}
                  onClick={handleLike}
                  whileTap={{ scale: 1.3 }}
                >
                  <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
                </motion.button>
                <button className="post-action-btn">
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
            {likeCount > 0 && (
              <p className="text-sm font-semibold text-white">{likeCount.toLocaleString()} likes</p>
            )}
          </div>

          {/* Comment input */}
          <form onSubmit={handleComment} className="border-t border-white/10 px-4 py-3 flex items-center gap-3">
            <input
              type="text"
              placeholder="Add a comment..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none"
            />
            {comment && (
              <motion.button
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                type="submit"
                className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center"
              >
                <Send size={14} className="text-white" />
              </motion.button>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
