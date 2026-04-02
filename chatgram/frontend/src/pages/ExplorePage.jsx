import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, TrendingUp, Loader2, Heart, MessageCircle } from 'lucide-react'
import api from '../utils/api'
import useAuthStore from '../context/authStore'

function ExploreGrid({ posts }) {
  return (
    <div className="grid grid-cols-3 gap-1 md:gap-2">
      {posts.map((post, i) => (
        <motion.div
          key={post._id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.03 }}
          className="relative group aspect-square overflow-hidden rounded-lg bg-dark-700 cursor-pointer"
        >
          <img
            src={post.mediaUrl}
            alt={post.caption}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-4">
            <span className="flex items-center gap-1.5 text-white font-semibold text-sm">
              <Heart size={18} fill="white" />
              {post.likes?.length || 0}
            </span>
            <span className="flex items-center gap-1.5 text-white font-semibold text-sm">
              <MessageCircle size={18} fill="white" />
              {post.comments?.length || 0}
            </span>
          </div>
          <Link to={`/post/${post._id}`} className="absolute inset-0" />
        </motion.div>
      ))}
    </div>
  )
}

export default function ExplorePage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState({ posts: [], users: [] })
  const [searching, setSearching] = useState(false)
  const [tab, setTab] = useState('trending')
  const { user } = useAuthStore()

  useEffect(() => {
    api.get('/explore/posts')
      .then(({ data }) => setPosts(data.posts || []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ posts: [], users: [] })
      return
    }
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const [usersRes, postsRes] = await Promise.all([
          api.get(`/users/search?q=${searchQuery}`),
          api.get(`/explore/search?q=${searchQuery}`),
        ])
        setSearchResults({
          users: usersRes.data.users || [],
          posts: postsRes.data.posts || [],
        })
      } finally {
        setSearching(false)
      }
    }, 400)
    return () => clearTimeout(t)
  }, [searchQuery])

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Search Bar */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        {searching && (
          <Loader2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-neon-purple animate-spin" />
        )}
        <input
          type="text"
          placeholder="Search posts, users, tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-11 pr-11"
        />
      </div>

      {/* Search Results */}
      {searchQuery && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
          {/* Users */}
          {searchResults.users.length > 0 && (
            <div className="card p-4 mb-4">
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Users</h3>
              <div className="space-y-3">
                {searchResults.users.map(u => (
                  <Link key={u._id} to={`/profile/${u.username}`} className="flex items-center gap-3 hover:bg-white/5 p-2 rounded-xl transition-colors">
                    {u.profilePicture ? (
                      <img src={u.profilePicture} className="w-10 h-10 rounded-full object-cover" alt="" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {u.username}
                        {u.isVerified && <span className="ml-1 text-neon-blue text-xs">✓</span>}
                      </p>
                      <p className="text-xs text-slate-500">{u.name}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Posts */}
          {searchResults.posts.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Posts</h3>
              <ExploreGrid posts={searchResults.posts} />
            </div>
          )}

          {searchResults.users.length === 0 && searchResults.posts.length === 0 && !searching && (
            <div className="card p-8 text-center">
              <p className="text-slate-500">No results for "{searchQuery}"</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Explore Grid */}
      {!searchQuery && (
        <>
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {['trending', 'recent'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 capitalize ${
                  tab === t
                    ? 'bg-gradient-primary text-white'
                    : 'glass glass-hover text-slate-400'
                }`}
              >
                {t === 'trending' && <TrendingUp size={14} className="inline mr-1" />}
                {t}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 size={32} className="animate-spin text-neon-purple" />
            </div>
          ) : (
            <ExploreGrid posts={posts} />
          )}
        </>
      )}
    </div>
  )
}
