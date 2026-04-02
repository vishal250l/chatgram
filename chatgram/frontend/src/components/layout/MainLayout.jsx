import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Search, Compass, MessageCircle, Bell, PlusSquare,
  User, Settings, LogOut, Zap, Menu, X
} from 'lucide-react'
import useAuthStore from '../../context/authStore'

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/explore', icon: Compass, label: 'Explore' },
  { to: '/messages', icon: MessageCircle, label: 'Messages' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/create', icon: PlusSquare, label: 'Create' },
]

export default function MainLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-dark-950 bg-mesh overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 h-full glass border-r border-white/5 p-6 z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Zap size={20} className="text-white" />
          </div>
          <span className="text-2xl font-display font-bold text-gradient">Chatgram</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `sidebar-item font-body font-medium ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom: Profile + Settings + Logout */}
        <div className="space-y-1 border-t border-white/5 pt-4">
          <NavLink
            to={`/profile/${user?.username}`}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
          >
            {user?.profilePicture ? (
              <img src={user.profilePicture} className="w-6 h-6 avatar" alt="" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <span className="font-medium">{user?.username}</span>
            {user?.isVerified && (
              <span className="ml-auto text-neon-blue text-xs">✓</span>
            )}
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={20} />
            <span>Settings</span>
          </NavLink>

          <button
            onClick={handleLogout}
            className="sidebar-item w-full text-left hover:text-red-400"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="text-xl font-display font-bold text-gradient">Chatgram</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl glass glass-hover"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 z-50"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-72 glass border-r border-white/5 p-6 z-50 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-display font-bold text-gradient">Chatgram</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl glass glass-hover"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="flex-1 space-y-1">
                {navItems.map(({ to, icon: Icon, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `sidebar-item ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={20} />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="space-y-1 border-t border-white/5 pt-4">
                <NavLink
                  to={`/profile/${user?.username}`}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                >
                  <User size={20} />
                  <span>{user?.username}</span>
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="sidebar-item w-full text-left hover:text-red-400"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto lg:pt-0 pt-16 scrollbar-none">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 px-4 py-2 flex items-center justify-around z-40">
        {navItems.map(({ to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `p-2 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-neon-purple bg-white/10'
                  : 'text-slate-500 hover:text-white'
              }`
            }
          >
            <Icon size={22} />
          </NavLink>
        ))}
      </div>
    </div>
  )
}
