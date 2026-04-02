# ⚡ Chatgram — Full-Stack Social Media App

A premium, Instagram-inspired social media platform built with a modern full-stack and dark neon UI.

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion |
| State | Zustand (with persistence) |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Realtime | Socket.io |
| Auth | JWT + bcryptjs |
| UI Fonts | Syne (display) + DM Sans (body) |

---

## 🗂 Project Structure

```
chatgram/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── postController.js
│   │   ├── userController.js
│   │   └── messageController.js
│   ├── middleware/
│   │   ├── auth.js              # JWT verify
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Message.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── posts.js
│   │   ├── messages.js
│   │   ├── notifications.js
│   │   └── explore.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   └── MainLayout.jsx      # Sidebar + mobile nav
    │   │   ├── post/
    │   │   │   └── PostCard.jsx        # Full post w/ like/comment
    │   │   └── common/
    │   │       └── SuggestedUsers.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── SignupPage.jsx
    │   │   ├── HomePage.jsx            # Feed + stories + suggestions
    │   │   ├── ExplorePage.jsx         # Search + trending grid
    │   │   ├── CreatePostPage.jsx      # Drag & drop upload
    │   │   ├── ProfilePage.jsx         # Posts/Saved tabs
    │   │   ├── MessagesPage.jsx        # Realtime chat
    │   │   ├── NotificationsPage.jsx
    │   │   ├── SettingsPage.jsx
    │   │   └── PostDetailPage.jsx
    │   ├── context/
    │   │   └── authStore.js            # Zustand store
    │   ├── utils/
    │   │   ├── api.js                  # Axios instance
    │   │   └── socket.js               # Socket.io client
    │   ├── styles/
    │   │   └── index.css               # Tailwind + custom classes
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### 1. Clone & Install

```bash
git clone https://github.com/yourname/chatgram.git
cd chatgram

# Install all dependencies
npm install        # root (concurrently)
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment

**Backend** — create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatgram
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
NODE_ENV=development

# Optional: Cloudinary (for real image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Frontend** — create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

### 3. Start Development

```bash
# From root directory — starts both frontend & backend
npm run dev

# OR separately:
npm run dev:backend     # http://localhost:5000
npm run dev:frontend    # http://localhost:3000
```

### 4. Open in browser
```
http://localhost:3000
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/posts` | Create post |
| GET | `/api/posts/feed` | Get feed (paginated) |
| GET | `/api/posts/:id` | Get single post |
| PUT | `/api/posts/:id/like` | Like/unlike |
| POST | `/api/posts/:id/comment` | Add comment |
| DELETE | `/api/posts/:id` | Delete post |
| PUT | `/api/posts/:id/save` | Save/unsave |
| GET | `/api/posts/user/:userId` | Get user posts |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/:username` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/:id/follow` | Follow/unfollow |
| GET | `/api/users/search?q=` | Search users |
| GET | `/api/users/suggestions` | Suggested users |
| GET | `/api/users/saved` | Saved posts |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/messages` | Send message |
| GET | `/api/messages/:userId` | Get conversation |
| GET | `/api/messages/conversations` | All conversations |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get all |
| PUT | `/api/notifications/read` | Mark all read |
| DELETE | `/api/notifications/:id` | Delete one |

---

## 🔌 Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `user_online` | Client → Server | Register online status |
| `online_users` | Server → All | Broadcast online list |
| `send_message` | Client → Server | Send chat message |
| `receive_message` | Server → Client | Deliver message |
| `send_notification` | Server → Client | Push notification |
| `typing` | Client → Server | Typing indicator |
| `stop_typing` | Client → Server | Stop typing |

---

## ✨ Features Summary

- 🔐 JWT Auth with bcrypt password hashing
- 📸 Post creation with drag & drop upload
- ❤️ Like, comment, save posts
- 💬 Real-time 1:1 messaging with typing indicators
- 🔔 Real-time notifications (likes, comments, follows, messages)
- 👥 Follow/unfollow system
- 🔍 Explore page with trending posts & user search
- 📱 Mobile-first responsive design
- 🌙 Dark theme with neon purple/blue/cyan accents
- ✨ Glassmorphism cards + Framer Motion animations
- ♾️ Infinite scroll feed
- 🖼️ Lazy loading images
- 🔒 Protected routes + session validation

---

## 🗄 Database Models

### User Schema
```js
{ name, username, email, password, profilePicture, coverPhoto,
  bio, website, followers[], following[], posts[], savedPosts[],
  isVerified, isPrivate, theme, createdAt }
```

### Post Schema
```js
{ user, mediaUrl, mediaType, caption, tags[], location,
  likes[], comments[{ user, text, likes[] }], savedBy[], isArchived, createdAt }
```

### Message Schema
```js
{ sender, receiver, message, mediaUrl, isRead, conversationId, createdAt }
```

### Notification Schema
```js
{ recipient, sender, type, post, message, isRead, createdAt }
```

---

## 🌐 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables from `.env.example`
2. Set `MONGODB_URI` to your MongoDB Atlas URI
3. Set `CLIENT_URL` to your frontend domain
4. Deploy

### Frontend (Vercel / Netlify)
1. Set `VITE_API_URL` to your backend URL
2. Build: `npm run build`
3. Deploy `/dist` folder

---

## 📝 License

MIT — Made with ⚡ by the Chatgram team
