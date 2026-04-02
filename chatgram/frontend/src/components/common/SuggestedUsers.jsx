import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../utils/api'
import useAuthStore from '../../context/authStore'
import toast from 'react-hot-toast'

export default function SuggestedUsers({ users: initialUsers }) {
  const { user } = useAuthStore()
  const [users, setUsers] = useState(initialUsers || [])
  const [followStates, setFollowStates] = useState({})

  const handleFollow = async (userId) => {
    setFollowStates(prev => ({ ...prev, [userId]: !prev[userId] }))
    try {
      await api.put(`/users/${userId}/follow`)
    } catch {
      setFollowStates(prev => ({ ...prev, [userId]: !prev[userId] }))
      toast.error('Failed to follow user')
    }
  }

  if (!users?.length) return null

  return (
    <div className="space-y-4">
      {/* Current user profile */}
      <div className="flex items-center gap-3 mb-6">
        <Link to={`/profile/${user?.username}`}>
          {user?.profilePicture ? (
            <img src={user.profilePicture} className="w-12 h-12 rounded-full object-cover" alt="" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-lg">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${user?.username}`} className="text-sm font-semibold text-white hover:underline block truncate">
            {user?.username}
          </Link>
          <p className="text-xs text-slate-500 truncate">{user?.name}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-slate-400">Suggested for you</p>
        <button className="text-xs font-semibold text-white hover:text-slate-300 transition-colors">See All</button>
      </div>

      <div className="space-y-3">
        {users.slice(0, 5).map((u, i) => (
          <motion.div
            key={u._id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-3"
          >
            <Link to={`/profile/${u.username}`} className="flex-shrink-0">
              {u.profilePicture ? (
                <img src={u.profilePicture} className="w-8 h-8 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold">
                  {u.name?.[0]?.toUpperCase()}
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link to={`/profile/${u.username}`} className="text-xs font-semibold text-white hover:underline block truncate">
                {u.username}
                {u.isVerified && <span className="ml-1 text-neon-blue">✓</span>}
              </Link>
              <p className="text-xs text-slate-500">{u.followers?.length} followers</p>
            </div>
            <button
              onClick={() => handleFollow(u._id)}
              className={`text-xs font-semibold transition-colors flex-shrink-0 ${
                followStates[u._id]
                  ? 'text-slate-400 hover:text-white'
                  : 'text-neon-purple hover:text-purple-300'
              }`}
            >
              {followStates[u._id] ? 'Following' : 'Follow'}
            </button>
          </motion.div>
        ))}
      </div>

      <p className="text-xs text-slate-600 mt-6">
        © 2024 Chatgram. Made with ⚡
      </p>
    </div>
  )
}
