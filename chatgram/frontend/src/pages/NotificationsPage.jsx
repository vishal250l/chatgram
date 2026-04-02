import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, MessageCircle, UserPlus, Bell, Trash2, Loader2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import api from '../utils/api'
import { getSocket } from '../utils/socket'
import toast from 'react-hot-toast'

const typeConfig = {
  like: { icon: Heart, color: 'text-red-400', bg: 'bg-red-500/10' },
  comment: { icon: MessageCircle, color: 'text-neon-blue', bg: 'bg-blue-500/10' },
  follow: { icon: UserPlus, color: 'text-neon-purple', bg: 'bg-purple-500/10' },
  message: { icon: MessageCircle, color: 'text-neon-cyan', bg: 'bg-cyan-500/10' },
  mention: { icon: Bell, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
}

function NotificationItem({ notif, onDelete }) {
  const config = typeConfig[notif.type] || typeConfig.like
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-200 hover:bg-white/5 ${
        !notif.isRead ? 'bg-white/5 border border-white/5' : ''
      }`}
    >
      {/* Avatar */}
      <Link to={`/profile/${notif.sender?.username}`} className="relative flex-shrink-0">
        {notif.sender?.profilePicture ? (
          <img src={notif.sender.profilePicture} className="w-12 h-12 rounded-full object-cover" alt="" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
            {notif.sender?.name?.[0]?.toUpperCase()}
          </div>
        )}
        <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full ${config.bg} flex items-center justify-center border border-dark-900`}>
          <Icon size={12} className={config.color} />
        </div>
      </Link>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-300">
          <Link to={`/profile/${notif.sender?.username}`} className="font-semibold text-white hover:underline mr-1">
            {notif.sender?.username}
          </Link>
          {notif.message?.replace(`${notif.sender?.username} `, '')}
        </p>
        <p className="text-xs text-slate-600 mt-1">
          {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
        </p>
      </div>

      {/* Post thumbnail if available */}
      {notif.post?.mediaUrl && (
        <Link to={`/post/${notif.post._id}`} className="flex-shrink-0">
          <img src={notif.post.mediaUrl} className="w-12 h-12 rounded-lg object-cover" alt="" />
        </Link>
      )}

      {/* Delete */}
      <button
        onClick={() => onDelete(notif._id)}
        className="p-2 rounded-lg hover:bg-white/10 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
      >
        <Trash2 size={14} />
      </button>
    </motion.div>
  )
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    api.get('/notifications')
      .then(({ data }) => setNotifications(data.notifications || []))
      .finally(() => setLoading(false))

    // Mark all as read
    api.put('/notifications/read').catch(() => {})

    // Listen for new notifications
    const socket = getSocket()
    if (socket) {
      socket.on('receive_notification', (notif) => {
        setNotifications(prev => [notif, ...prev])
        toast.custom((t) => (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass neon-border rounded-xl px-4 py-3 flex items-center gap-3"
          >
            <Bell size={16} className="text-neon-purple" />
            <span className="text-sm text-slate-200">{notif.message}</span>
          </motion.div>
        ))
      })
    }
    return () => getSocket()?.off('receive_notification')
  }, [])

  const handleDelete = async (id) => {
    setNotifications(prev => prev.filter(n => n._id !== id))
    await api.delete(`/notifications/${id}`).catch(() => {})
  }

  const filtered = filter === 'all'
    ? notifications
    : notifications.filter(n => n.type === filter)

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'like', label: 'Likes' },
    { id: 'comment', label: 'Comments' },
    { id: 'follow', label: 'Follows' },
    { id: 'message', label: 'Messages' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-gradient">Notifications</h1>
        {notifications.some(n => !n.isRead) && (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-primary text-white">
            {notifications.filter(n => !n.isRead).length} new
          </span>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
              filter === tab.id
                ? 'bg-gradient-primary text-white'
                : 'glass glass-hover text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={32} className="animate-spin text-neon-purple" />
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card p-12 text-center"
        >
          <Bell size={48} className="mx-auto text-slate-700 mb-4" />
          <p className="text-slate-500">No notifications yet</p>
        </motion.div>
      ) : (
        <div className="card divide-y divide-white/5 group">
          <AnimatePresence>
            {filtered.map(notif => (
              <NotificationItem key={notif._id} notif={notif} onDelete={handleDelete} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
