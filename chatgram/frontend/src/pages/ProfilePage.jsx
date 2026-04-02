import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Grid3X3, Bookmark, Settings, UserPlus, UserCheck, MessageCircle, Loader2 } from 'lucide-react'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import toast from 'react-hot-toast'

function PostGrid({ posts }) {
  return (
    <div className="grid grid-cols-3 gap-1">
      {posts.map((post, i) => (
        <motion.div
          key={post._id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.04 }}
          className="relative group aspect-square overflow-hidden bg-dark-700 cursor-pointer"
        >
          <img
            src={post.mediaUrl}
            alt={post.caption}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
            <span className="text-white font-bold text-sm">❤️ {post.likes?.length || 0}</span>
            <span className="text-white font-bold text-sm">💬 {post.comments?.length || 0}</span>
          </div>
          <Link to={`/post/${post._id}`} className="absolute inset-0" />
        </motion.div>
      ))}
    </div>
  )
}

export default function ProfilePage() {
  const { username } = useParams()
  const { user: currentUser, updateUser } = useAuthStore()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [savedPosts, setSavedPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('posts')
  const [isFollowing, setIsFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)

  const isOwnProfile = currentUser?.username === username

  useEffect(() => {
    setLoading(true)
    api.get(`/users/${username}`)
      .then(({ data }) => {
        setProfile(data.user)
        setPosts(data.posts)
        setIsFollowing(data.user.followers?.some(f => f._id === currentUser?._id || f === currentUser?._id))
      })
      .catch(() => toast.error('User not found'))
      .finally(() => setLoading(false))
  }, [username])

  useEffect(() => {
    if (isOwnProfile && tab === 'saved') {
      api.get('/users/saved').then(({ data }) => setSavedPosts(data.posts))
    }
  }, [tab, isOwnProfile])

  const handleFollow = async () => {
    setFollowLoading(true)
    setIsFollowing(!isFollowing)
    setProfile(prev => ({
      ...prev,
      followers: isFollowing
        ? prev.followers.filter(f => f._id !== currentUser._id)
        : [...prev.followers, currentUser],
    }))
    try {
      await api.put(`/users/${profile._id}/follow`)
    } catch {
      setIsFollowing(isFollowing)
      toast.error('Action failed')
    } finally {
      setFollowLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 size={32} className="animate-spin text-neon-purple" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500">User not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Cover Photo */}
      <div className="relative h-40 md:h-56 bg-dark-700 overflow-hidden">
        {profile.coverPhoto ? (
          <img src={profile.coverPhoto} className="w-full h-full object-cover" alt="" />
        ) : (
          <div className="w-full h-full bg-mesh" style={{
            background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(59,130,246,0.2), rgba(34,211,238,0.15))'
          }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 to-transparent" />
      </div>

      {/* Profile Header */}
      <div className="px-4 md:px-8 pb-6 relative">
        {/* Avatar */}
        <div className="flex items-end justify-between -mt-16 mb-4">
          <div className="gradient-ring p-0.5">
            <div className="gradient-ring-inner p-0.5">
              {profile.profilePicture ? (
                <img src={profile.profilePicture} className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-primary flex items-center justify-center text-4xl font-display font-bold">
                  {profile.name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-4">
            {isOwnProfile ? (
              <Link to="/settings" className="btn-ghost flex items-center gap-2 border border-white/20">
                <Settings size={16} />
                Edit Profile
              </Link>
            ) : (
              <>
                <motion.button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={isFollowing ? 'btn-ghost border border-white/20' : 'btn-primary'}
                  whileTap={{ scale: 0.97 }}
                >
                  {isFollowing ? (
                    <span className="flex items-center gap-2"><UserCheck size={16} />Following</span>
                  ) : (
                    <span className="flex items-center gap-2"><UserPlus size={16} />Follow</span>
                  )}
                </motion.button>
                <Link
                  to={`/messages/${profile._id}`}
                  className="btn-ghost border border-white/20 flex items-center gap-2"
                >
                  <MessageCircle size={16} />
                  Message
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-display font-bold text-white">{profile.name}</h1>
            {profile.isVerified && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold text-neon-blue border border-neon-blue/30 bg-neon-blue/10">
                ✓ Verified
              </span>
            )}
          </div>
          <p className="text-slate-400 text-sm">@{profile.username}</p>
          {profile.bio && <p className="text-slate-300 text-sm max-w-md">{profile.bio}</p>}
          {profile.website && (
            <a href={profile.website} target="_blank" rel="noreferrer"
              className="text-neon-purple text-sm hover:underline">
              {profile.website}
            </a>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-8 mt-5 pt-5 border-t border-white/10">
          {[
            { label: 'Posts', value: posts.length },
            { label: 'Followers', value: profile.followers?.length || 0 },
            { label: 'Following', value: profile.following?.length || 0 },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-xl font-display font-bold text-white">{value.toLocaleString()}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-t border-white/10">
        <button
          onClick={() => setTab('posts')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors border-b-2 ${
            tab === 'posts' ? 'border-neon-purple text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Grid3X3 size={16} />
          Posts
        </button>
        {isOwnProfile && (
          <button
            onClick={() => setTab('saved')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors border-b-2 ${
              tab === 'saved' ? 'border-neon-purple text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            <Bookmark size={16} />
            Saved
          </button>
        )}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'posts' && (
            posts.length > 0
              ? <PostGrid posts={posts} />
              : (
                <div className="py-16 text-center text-slate-500">
                  <Grid3X3 size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No posts yet</p>
                </div>
              )
          )}
          {tab === 'saved' && (
            savedPosts.length > 0
              ? <PostGrid posts={savedPosts} />
              : (
                <div className="py-16 text-center text-slate-500">
                  <Bookmark size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No saved posts</p>
                </div>
              )
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
