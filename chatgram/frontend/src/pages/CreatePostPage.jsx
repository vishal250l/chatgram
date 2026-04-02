import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, Image, MapPin, X, Loader2, Sparkles } from 'lucide-react'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import toast from 'react-hot-toast'

export default function CreatePostPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [step, setStep] = useState(1) // 1: upload, 2: details
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [location, setLocation] = useState('')
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(false)

  const onDrop = useCallback((acceptedFiles) => {
    const f = acceptedFiles[0]
    if (!f) return
    setFile(f)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.readAsDataURL(f)
    setStep(2)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'], 'video/*': ['.mp4'] },
    maxSize: 20 * 1024 * 1024,
    multiple: false,
  })

  const handleSubmit = async () => {
    if (!preview) return toast.error('Please select an image')
    setLoading(true)
    try {
      // For demo: use the base64 preview as mediaUrl
      // In production: upload to Cloudinary first
      await api.post('/posts', {
        mediaUrl: preview,
        mediaType: file?.type?.startsWith('video') ? 'video' : 'image',
        caption,
        location,
        tags,
      })
      toast.success('Post shared! 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-gradient">Create Post</h1>
        {step === 2 && (
          <button
            onClick={() => { setStep(1); setPreview(null); setFile(null) }}
            className="btn-ghost"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <div
              {...getRootProps()}
              className={`card p-16 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 border-2 border-dashed
                ${isDragActive
                  ? 'border-neon-purple bg-purple-500/10'
                  : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                }`}
            >
              <input {...getInputProps()} />
              <motion.div
                animate={{ y: isDragActive ? -8 : 0 }}
                className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center mb-6"
                style={{ boxShadow: isDragActive ? '0 0 40px rgba(168,85,247,0.5)' : 'none' }}
              >
                {isDragActive ? <Sparkles size={32} className="text-white" /> : <Upload size={32} className="text-white" />}
              </motion.div>
              <h3 className="text-xl font-display font-semibold text-white mb-2">
                {isDragActive ? 'Drop it here!' : 'Share your moment'}
              </h3>
              <p className="text-slate-500 text-sm text-center mb-6">
                Drag & drop a photo or video, or click to browse
              </p>
              <div className="flex gap-3">
                <div className="glass px-4 py-2 rounded-xl text-xs text-slate-400 flex items-center gap-2">
                  <Image size={14} />
                  JPG, PNG, WebP
                </div>
                <div className="glass px-4 py-2 rounded-xl text-xs text-slate-400">
                  Max 20MB
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            className="card overflow-hidden"
          >
            <div className="md:flex">
              {/* Preview */}
              <div className="md:w-1/2 bg-dark-800">
                <div className="aspect-square relative">
                  {file?.type?.startsWith('video') ? (
                    <video src={preview} className="w-full h-full object-cover" controls />
                  ) : (
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  )}
                </div>
              </div>

              {/* Form */}
              <div className="md:w-1/2 p-6 flex flex-col gap-4">
                {/* Author */}
                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                  {user?.profilePicture ? (
                    <img src={user.profilePicture} className="w-9 h-9 rounded-full object-cover" alt="" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center font-bold">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-semibold text-white">{user?.username}</span>
                </div>

                {/* Caption */}
                <div>
                  <label className="text-xs text-slate-500 font-medium mb-1 block">Caption</label>
                  <textarea
                    placeholder="Write a caption..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    rows={4}
                    maxLength={2200}
                    className="input-field resize-none"
                  />
                  <p className="text-xs text-slate-600 text-right mt-1">{caption.length}/2200</p>
                </div>

                {/* Location */}
                <div className="relative">
                  <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Add location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="input-field pl-10 text-sm"
                  />
                </div>

                {/* Tags */}
                <div>
                  <input
                    type="text"
                    placeholder="Tags (comma separated): nature, travel"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="input-field text-sm"
                  />
                </div>

                {/* Submit */}
                <motion.button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary mt-auto"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      Sharing...
                    </span>
                  ) : 'Share Post ✨'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
