import React, { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, ArrowLeft, Circle, Loader2, MessageCircle } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import { getSocket } from '../utils/socket'
import toast from 'react-hot-toast'

function ConversationItem({ conv, isActive, onClick, onlineUsers }) {
  const isOnline = onlineUsers?.includes(conv.user._id)
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-4 rounded-xl text-left transition-all duration-200 ${
        isActive ? 'bg-white/10 border border-white/10' : 'hover:bg-white/5'
      }`}
    >
      <div className="relative flex-shrink-0">
        {conv.user.profilePicture ? (
          <img src={conv.user.profilePicture} className="w-12 h-12 rounded-full object-cover" alt="" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
            {conv.user.name?.[0]?.toUpperCase()}
          </div>
        )}
        {isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-dark-900" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-white truncate">{conv.user.username}</p>
          <span className="text-xs text-slate-600 flex-shrink-0">
            {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { addSuffix: false })}
          </span>
        </div>
        <p className="text-xs text-slate-500 truncate mt-0.5">
          {conv.lastMessage.message}
        </p>
      </div>
      {conv.unreadCount > 0 && (
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-neon-purple text-white text-xs font-bold flex items-center justify-center">
          {conv.unreadCount}
        </span>
      )}
    </button>
  )
}

function MessageBubble({ msg, isOwn }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}
    >
      <div
        className={`max-w-xs md:max-w-sm px-4 py-2.5 rounded-2xl text-sm ${
          isOwn
            ? 'bg-gradient-primary text-white rounded-br-sm'
            : 'glass text-slate-200 rounded-bl-sm'
        }`}
      >
        <p>{msg.message}</p>
        <p className={`text-xs mt-1 ${isOwn ? 'text-white/60' : 'text-slate-600'}`}>
          {format(new Date(msg.createdAt), 'HH:mm')}
          {isOwn && <span className="ml-1">{msg.isRead ? '✓✓' : '✓'}</span>}
        </p>
      </div>
    </motion.div>
  )
}

export default function MessagesPage() {
  const { userId } = useParams()
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMsg, setNewMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState([])
  const [typing, setTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const typingTimerRef = useRef(null)

  useEffect(() => {
    api.get('/messages/conversations')
      .then(({ data }) => setConversations(data.conversations || []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (userId) {
      // Load or create conversation with userId
      api.get(`/messages/${userId}`)
        .then(({ data }) => {
          setMessages(data.messages || [])
          // Find or create activeConv info
          const conv = conversations.find(c => c.user._id === userId)
          if (conv) setActiveConv(conv)
        })
    }
  }, [userId, conversations])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('online_users', (users) => setOnlineUsers(users))
    socket.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg])
    })
    socket.on('typing', ({ senderId }) => {
      if (activeConv?.user._id === senderId) setTyping(true)
    })
    socket.on('stop_typing', ({ senderId }) => {
      if (activeConv?.user._id === senderId) setTyping(false)
    })

    return () => {
      socket.off('online_users')
      socket.off('receive_message')
      socket.off('typing')
      socket.off('stop_typing')
    }
  }, [activeConv])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const openConversation = async (conv) => {
    setActiveConv(conv)
    try {
      const { data } = await api.get(`/messages/${conv.user._id}`)
      setMessages(data.messages || [])
    } catch {
      toast.error('Failed to load messages')
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMsg.trim() || !activeConv) return
    setSending(true)
    const optimistic = {
      _id: Date.now().toString(),
      sender: { _id: user._id },
      receiver: { _id: activeConv.user._id },
      message: newMsg,
      createdAt: new Date().toISOString(),
      isRead: false,
    }
    setMessages(prev => [...prev, optimistic])
    setNewMsg('')

    const socket = getSocket()
    socket?.emit('send_message', {
      ...optimistic,
      receiverId: activeConv.user._id,
    })

    try {
      await api.post('/messages', {
        receiverId: activeConv.user._id,
        message: newMsg,
      })
    } catch {
      setMessages(prev => prev.filter(m => m._id !== optimistic._id))
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const handleTyping = (e) => {
    setNewMsg(e.target.value)
    const socket = getSocket()
    if (socket && activeConv) {
      socket.emit('typing', { receiverId: activeConv.user._id, senderId: user._id })
      clearTimeout(typingTimerRef.current)
      typingTimerRef.current = setTimeout(() => {
        socket.emit('stop_typing', { receiverId: activeConv.user._id, senderId: user._id })
      }, 1500)
    }
  }

  return (
    <div className="flex h-full max-h-screen">
      {/* Sidebar: Conversations */}
      <div className={`${activeConv ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-white/5 h-full`}>
        <div className="p-4 border-b border-white/5">
          <h2 className="text-xl font-display font-bold text-gradient">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 scrollbar-none">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 size={24} className="animate-spin text-neon-purple" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="py-12 text-center">
              <MessageCircle size={32} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-500 text-sm">No conversations yet</p>
            </div>
          ) : (
            conversations.map(conv => (
              <ConversationItem
                key={conv.user._id}
                conv={conv}
                isActive={activeConv?.user._id === conv.user._id}
                onClick={() => openConversation(conv)}
                onlineUsers={onlineUsers}
              />
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      {activeConv ? (
        <div className="flex-1 flex flex-col h-full">
          {/* Chat Header */}
          <div className="flex items-center gap-3 p-4 border-b border-white/5 glass">
            <button
              onClick={() => setActiveConv(null)}
              className="md:hidden p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="relative">
              {activeConv.user.profilePicture ? (
                <img src={activeConv.user.profilePicture} className="w-10 h-10 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
                  {activeConv.user.name?.[0]?.toUpperCase()}
                </div>
              )}
              {onlineUsers.includes(activeConv.user._id) && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-dark-900" />
              )}
            </div>
            <div>
              <p className="font-semibold text-white">{activeConv.user.username}</p>
              <p className="text-xs text-slate-500">
                {onlineUsers.includes(activeConv.user._id) ? (
                  <span className="text-green-400 flex items-center gap-1">
                    <Circle size={8} fill="currentColor" />
                    Online
                  </span>
                ) : 'Offline'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 scrollbar-none">
            {messages.map(msg => (
              <MessageBubble
                key={msg._id}
                msg={msg}
                isOwn={msg.sender?._id === user._id || msg.sender === user._id}
              />
            ))}
            {typing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-slate-500 text-sm mb-2"
              >
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full bg-neon-purple"
                      animate={{ y: [0, -6, 0] }}
                      transition={{ delay: i * 0.15, repeat: Infinity, duration: 0.6 }}
                    />
                  ))}
                </div>
                <span className="text-xs">typing...</span>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMsg}
                onChange={handleTyping}
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none"
              />
              <motion.button
                type="submit"
                disabled={!newMsg.trim() || sending}
                className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center disabled:opacity-40 flex-shrink-0"
                whileTap={{ scale: 0.9 }}
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} className="text-white" />}
              </motion.button>
            </div>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center flex-col gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center opacity-40">
            <MessageCircle size={36} className="text-white" />
          </div>
          <p className="text-slate-500 text-lg font-display">Select a conversation</p>
        </div>
      )}
    </div>
  )
}
