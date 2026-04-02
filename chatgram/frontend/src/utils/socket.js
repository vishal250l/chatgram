import { io } from 'socket.io-client'

let socket = null

export const connectSocket = (userId) => {
  if (socket?.connected) return socket

  socket = io(window.location.origin, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  })

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id)
    if (userId) socket.emit('user_online', userId)
  })

  socket.on('disconnect', () => {
    console.log('Socket disconnected')
  })

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export default { connectSocket, getSocket, disconnectSocket }
