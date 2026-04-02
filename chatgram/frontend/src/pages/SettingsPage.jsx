import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Bell, Palette, Shield, Loader2, Camera } from 'lucide-react'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import toast from 'react-hot-toast'

const sections = [
  { id: 'profile', icon: User, label: 'Edit Profile' },
  { id: 'password', icon: Lock, label: 'Password' },
  { id: 'appearance', icon: Palette, label: 'Appearance' },
  { id: 'privacy', icon: Shield, label: 'Privacy' },
]

function ProfileSection({ user, onSave }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    website: user?.website || '',
    profilePicture: user?.profilePicture || '',
  })
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      const { data } = await api.put('/users/profile', form)
      onSave(data.user)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Avatar */}
      <div className="flex items-center gap-4">
        <div className="relative">
          {form.profilePicture ? (
            <img src={form.profilePicture} className="w-20 h-20 rounded-full object-cover" alt="" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center text-2xl font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center border-2 border-dark-800">
            <Camera size={14} className="text-white" />
          </button>
        </div>
        <div>
          <p className="font-semibold text-white">{user?.username}</p>
          <p className="text-xs text-slate-500">Tap camera to change photo</p>
        </div>
      </div>

      <div>
        <label className="text-xs text-slate-500 font-medium mb-1.5 block">Profile Picture URL</label>
        <input
          type="url"
          placeholder="https://example.com/photo.jpg"
          value={form.profilePicture}
          onChange={e => setForm({ ...form, profilePicture: e.target.value })}
          className="input-field"
        />
      </div>

      <div>
        <label className="text-xs text-slate-500 font-medium mb-1.5 block">Full Name</label>
        <input
          type="text"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          className="input-field"
          maxLength={50}
        />
      </div>

      <div>
        <label className="text-xs text-slate-500 font-medium mb-1.5 block">Bio</label>
        <textarea
          value={form.bio}
          onChange={e => setForm({ ...form, bio: e.target.value })}
          className="input-field resize-none"
          rows={3}
          maxLength={150}
          placeholder="Tell your story..."
        />
        <p className="text-xs text-slate-600 text-right mt-1">{form.bio.length}/150</p>
      </div>

      <div>
        <label className="text-xs text-slate-500 font-medium mb-1.5 block">Website</label>
        <input
          type="url"
          value={form.website}
          onChange={e => setForm({ ...form, website: e.target.value })}
          className="input-field"
          placeholder="https://yourwebsite.com"
        />
      </div>

      <motion.button
        onClick={handleSave}
        disabled={loading}
        className="btn-primary"
        whileTap={{ scale: 0.98 }}
      >
        {loading ? (
          <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" />Saving...</span>
        ) : 'Save Changes'}
      </motion.button>
    </div>
  )
}

function PasswordSection() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = async () => {
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match')
    if (form.newPassword.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await api.put('/users/password', form)
      toast.success('Password updated!')
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {['currentPassword', 'newPassword', 'confirmPassword'].map((key) => (
        <div key={key}>
          <label className="text-xs text-slate-500 font-medium mb-1.5 block capitalize">
            {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
          </label>
          <input
            type="password"
            value={form[key]}
            onChange={e => setForm({ ...form, [key]: e.target.value })}
            className="input-field"
            placeholder="••••••••"
          />
        </div>
      ))}
      <motion.button
        onClick={handleChange}
        disabled={loading}
        className="btn-primary"
        whileTap={{ scale: 0.98 }}
      >
        {loading ? <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" />Updating...</span> : 'Update Password'}
      </motion.button>
    </div>
  )
}

function AppearanceSection() {
  const { user, updateUser } = useAuthStore()
  const [theme, setTheme] = useState(user?.theme || 'dark')

  const handleThemeChange = async (t) => {
    setTheme(t)
    updateUser({ theme: t })
    await api.put('/users/profile', { theme: t })
    toast.success(`Switched to ${t} mode`)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">Theme</p>
      <div className="grid grid-cols-2 gap-3">
        {['dark', 'light'].map(t => (
          <button
            key={t}
            onClick={() => handleThemeChange(t)}
            className={`p-4 rounded-xl border-2 transition-all duration-200 text-sm font-medium capitalize ${
              theme === t ? 'border-neon-purple text-white bg-white/10' : 'border-white/10 text-slate-400 hover:border-white/20'
            }`}
          >
            {t === 'dark' ? '🌙' : '☀️'} {t} Mode
          </button>
        ))}
      </div>
    </div>
  )
}

function PrivacySection() {
  const { user, updateUser } = useAuthStore()
  const [isPrivate, setIsPrivate] = useState(user?.isPrivate || false)

  const toggle = async () => {
    setIsPrivate(!isPrivate)
    updateUser({ isPrivate: !isPrivate })
    await api.put('/users/profile', { isPrivate: !isPrivate })
    toast.success(`Account is now ${!isPrivate ? 'private' : 'public'}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 glass rounded-xl">
        <div>
          <p className="font-medium text-white">Private Account</p>
          <p className="text-xs text-slate-500 mt-0.5">Only approved followers can see your content</p>
        </div>
        <button
          onClick={toggle}
          className={`relative w-12 h-6 rounded-full transition-all duration-300 ${isPrivate ? 'bg-gradient-primary' : 'bg-white/20'}`}
        >
          <motion.div
            animate={{ x: isPrivate ? 24 : 2 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
          />
        </button>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const [activeSection, setActiveSection] = useState('profile')

  const sectionComponents = {
    profile: <ProfileSection user={user} onSave={updateUser} />,
    password: <PasswordSection />,
    appearance: <AppearanceSection />,
    privacy: <PrivacySection />,
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-display font-bold text-gradient mb-6">Settings</h1>

      <div className="flex gap-6 flex-col md:flex-row">
        {/* Sidebar */}
        <div className="md:w-48 flex-shrink-0">
          <nav className="space-y-1">
            {sections.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`sidebar-item w-full text-left ${activeSection === id ? 'active' : ''}`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="card p-6"
          >
            <h2 className="text-lg font-display font-semibold text-white mb-6">
              {sections.find(s => s.id === activeSection)?.label}
            </h2>
            {sectionComponents[activeSection]}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
