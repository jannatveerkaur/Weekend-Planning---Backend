// Socket.io Configuration
const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initializeSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Middleware for socket authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.email = decoded.email;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Join room for group chat
    socket.on('joinRoom', (roomId) => {
      socket.join(`group-${roomId}`);
      io.to(`group-${roomId}`).emit('userJoined', {
        userId: socket.userId,
        message: `${socket.email} joined the room`,
      });
    });

    // Leave room
    socket.on('leaveRoom', (roomId) => {
      socket.leave(`group-${roomId}`);
      io.to(`group-${roomId}`).emit('userLeft', {
        userId: socket.userId,
        message: `${socket.email} left the room`,
      });
    });

    // Send message
    socket.on('sendMessage', (data) => {
      io.to(`group-${data.roomId}`).emit('receiveMessage', {
        userId: socket.userId,
        message: data.message,
        roomId: data.roomId,
        timestamp: new Date(),
      });
    });

    // Typing indicator
    socket.on('typing', (data) => {
      socket.broadcast.to(`group-${data.roomId}`).emit('typing', {
        userId: socket.userId,
        isTyping: data.isTyping,
      });
    });

    // Live vote update
    socket.on('voteUpdated', (data) => {
      io.emit('voteUpdate', data);
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
      socket.broadcast.emit('userOffline', { userId: socket.userId });
    });
  });

  return io;
};

module.exports = {
  initializeSocket,
};
