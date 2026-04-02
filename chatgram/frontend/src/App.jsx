import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import useAuthStore from './context/authStore'
import { connectSocket } from './utils/socket'

// Pages
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import ExplorePage from './pages/ExplorePage'
import MessagesPage from './pages/MessagesPage'
import NotificationsPage from './pages/NotificationsPage'
import CreatePostPage from './pages/CreatePostPage'
import SettingsPage from './pages/SettingsPage'
import PostDetailPage from './pages/PostDetailPage'

// Layout
import MainLayout from './components/layout/MainLayout'

const ProtectedRoute = ({ children }) => {
  const { token } = useAuthStore()
  return token ? children : <Navigate to="/login" replace />
}

const PublicRoute = ({ children }) => {
  const { token } = useAuthStore()
  return !token ? children : <Navigate to="/" replace />
}

export default function App() {
  const { user, token, getMe } = useAuthStore()

  useEffect(() => {
    if (token) {
      getMe()
    }
  }, [token])

  useEffect(() => {
    if (user?._id) {
      connectSocket(user._id)
    }
  }, [user?._id])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0f0f1a',
            color: '#f1f5f9',
            border: '1px solid rgba(168,85,247,0.3)',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
          },
          success: { iconTheme: { primary: '#a855f7', secondary: '#0f0f1a' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#0f0f1a' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<HomePage />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="messages/:userId" element={<MessagesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="create" element={<CreatePostPage />} />
          <Route path="profile/:username" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="post/:id" element={<PostDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
