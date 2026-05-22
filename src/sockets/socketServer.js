// Socket Server
const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

const setupSocketServer = (io) => {
  // Track connected users
  const onlineUsers = new Map(); // userId -> socketId

  // Connection event
  io.on('connection', (socket) => {
    console.log(`New user connected: ${socket.id}`);

    // Authenticate user on connection
    const token = socket.handshake.auth.token;

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
        onlineUsers.set(decoded.id, socket.id);

        // Notify others that user is online
        io.emit('userOnline', { userId: decoded.id });

        // Join user's personal room
        socket.join(`user-${decoded.id}`);

        // Send online users to the connected user
        socket.emit('onlineUsers', Array.from(onlineUsers.keys()));
      } catch (error) {
        console.error('Socket authentication failed:', error.message);
        socket.disconnect();
      }
    } else {
      socket.disconnect();
    }

    // Join group room
    socket.on('joinGroup', (groupId) => {
      socket.join(`group-${groupId}`);
      io.to(`group-${groupId}`).emit('userJoinedGroup', {
        userId: socket.userId,
        groupId,
        timestamp: new Date(),
      });
    });

    // Leave group room
    socket.on('leaveGroup', (groupId) => {
      socket.leave(`group-${groupId}`);
      io.to(`group-${groupId}`).emit('userLeftGroup', {
        userId: socket.userId,
        groupId,
        timestamp: new Date(),
      });
    });

    // Send group message
    socket.on('sendGroupMessage', async (data) => {
      try {
        const message = new Message({
          sender: socket.userId,
          group: data.groupId,
          content: data.content,
          messageType: data.messageType || 'text',
        });

        await message.save();
        await message.populate('sender', 'name profileImage email');

        io.to(`group-${data.groupId}`).emit('receiveGroupMessage', {
          messageId: message._id,
          sender: message.sender,
          content: message.content,
          groupId: data.groupId,
          timestamp: message.createdAt,
        });
      } catch (error) {
        console.error('Error sending group message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Send direct message
    socket.on('sendDirectMessage', async (data) => {
      try {
        const message = new Message({
          sender: socket.userId,
          recipient: data.recipientId,
          content: data.content,
          messageType: 'text',
        });

        await message.save();
        await message.populate('sender', 'name profileImage email');

        // Send to recipient
        const recipientSocketId = onlineUsers.get(data.recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('receiveDirectMessage', {
            messageId: message._id,
            sender: message.sender,
            content: message.content,
            timestamp: message.createdAt,
          });
        }

        // Send confirmation to sender
        socket.emit('messageDelivered', { messageId: message._id });
      } catch (error) {
        console.error('Error sending direct message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      if (data.groupId) {
        socket.broadcast.to(`group-${data.groupId}`).emit('typing', {
          userId: socket.userId,
          groupId: data.groupId,
          isTyping: data.isTyping,
        });
      }
    });

    // Vote update (for polls)
    socket.on('voteUpdated', (data) => {
      io.to(`group-${data.groupId}`).emit('pollVoteUpdate', {
        pollId: data.pollId,
        options: data.options,
        totalVotes: data.totalVotes,
      });
    });

    // Event RSVP update
    socket.on('rsvpUpdate', (data) => {
      io.to(`group-${data.groupId}`).emit('eventRsvpUpdate', {
        eventId: data.eventId,
        userId: socket.userId,
        status: data.status,
      });
    });

    // Notification event
    socket.on('notificationReceived', (data) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('newNotification', {
          title: data.title,
          message: data.message,
          type: data.type,
        });
      }
    });

    // Disconnect event
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('userOffline', { userId: socket.userId });
        console.log(`User disconnected: ${socket.userId}`);
      }
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  return io;
};

module.exports = setupSocketServer;
