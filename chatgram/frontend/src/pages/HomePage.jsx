import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import InfiniteScroll from 'react-infinite-scroll-component'
import PostCard from '../components/post/PostCard'
import SuggestedUsers from '../components/common/SuggestedUsers'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import { Loader2, Sparkles } from 'lucide-react'

function StorySkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 animate-pulse">
      <div className="w-16 h-16 rounded-full bg-dark-600" />
      <div className="w-12 h-2 rounded bg-dark-600" />
    </div>
  )
}

function PostSkeleton() {
  return (
    <div className="card mb-4 animate-pulse">
      <div className="flex items-center gap-3 p-4">
        <div className="w-10 h-10 rounded-full bg-dark-600" />
        <div className="space-y-2">
          <div className="w-24 h-3 rounded bg-dark-600" />
          <div className="w-16 h-2 rounded bg-dark-600" />
        </div>
      </div>
      <div className="bg-dark-600" style={{ aspectRatio: '1' }} />
      <div className="p-4 space-y-2">
        <div className="w-full h-3 rounded bg-dark-600" />
        <div className="w-2/3 h-3 rounded bg-dark-600" />
      </div>
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuthStore()
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [suggestions, setSuggestions] = useState([])

  const fetchPosts = useCallback(async (pageNum = 1) => {
    try {
      const { data } = await api.get(`/posts/feed?page=${pageNum}&limit=5`)
      if (pageNum === 1) {
        setPosts(data.posts)
      } else {
        setPosts(prev => [...prev, ...data.posts])
      }
      setHasMore(data.hasMore)
      setPage(pageNum)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts(1)
    api.get('/users/suggestions').then(({ data }) => setSuggestions(data.users || []))
  }, [])

  const loadMore = () => fetchPosts(page + 1)

  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId))
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 flex gap-8">
      {/* Feed */}
      <div className="flex-1 max-w-lg mx-auto lg:mx-0">
        {/* Stories bar */}
        <div className="card mb-6 p-4">
          <div className="flex gap-4 overflow-x-auto scrollbar-none">
            {/* Add story */}
            <div className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center
                group-hover:border-neon-purple transition-colors">
                <span className="text-2xl text-slate-500 group-hover:text-neon-purple transition-colors">+</span>
              </div>
              <span className="text-xs text-slate-500">Your story</span>
            </div>

            {loading ? (
              Array(5).fill(0).map((_, i) => <StorySkeleton key={i} />)
            ) : (
              suggestions.slice(0, 6).map((u) => (
                <div key={u._id} className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0">
                  <div className="gradient-ring p-0.5">
                    <div className="gradient-ring-inner p-0.5">
                      {u.profilePicture ? (
                        <img src={u.profilePicture} className="w-14 h-14 avatar" alt="" />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 group-hover:text-white transition-colors w-16 text-center truncate">
                    {u.username}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Posts Feed */}
        {loading ? (
          Array(3).fill(0).map((_, i) => <PostSkeleton key={i} />)
        ) : posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card p-12 text-center"
          >
            <Sparkles size={48} className="mx-auto text-neon-purple mb-4 opacity-50" />
            <h3 className="text-lg font-display font-semibold text-white mb-2">Your feed is empty</h3>
            <p className="text-slate-500 text-sm">Follow some users to see their posts here</p>
          </motion.div>
        ) : (
          <InfiniteScroll
            dataLength={posts.length}
            next={loadMore}
            hasMore={hasMore}
            loader={
              <div className="flex justify-center py-4">
                <Loader2 size={24} className="animate-spin text-neon-purple" />
              </div>
            }
            endMessage={
              <p className="text-center text-slate-600 text-sm py-4">You've seen all posts ✨</p>
            }
          >
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
            ))}
          </InfiniteScroll>
        )}
      </div>

      {/* Right Sidebar — Suggestions */}
      <div className="hidden lg:block w-72 flex-shrink-0">
        <div className="sticky top-6">
          <SuggestedUsers users={suggestions} />
        </div>
      </div>
    </div>
  )
}
