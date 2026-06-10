const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
dns.setDefaultResultOrder('ipv4first');

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/direct', require('./routes/direct'));

// Test route
app.get('/', (req, res) => {
  res.send('ChatMY API is running!');
});

// Online users map
const onlineUsers = new Map();

// Socket.io Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins with their token
  socket.on('user_connected', async (token) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const User = require('./models/User');
      await User.findByIdAndUpdate(decoded.id, { isOnline: true });
      onlineUsers.set(decoded.id, socket.id);
      socket.userId = decoded.id;
      socket.userName = decoded.name;
      io.emit('online_users', Array.from(onlineUsers.keys()));
      console.log(`${decoded.name} is online`);
    } catch (err) {
      console.log('Invalid token');
    }
  });

  // Join a room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`${socket.userName} joined room: ${roomId}`);
  });

  // Leave a room
  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`${socket.userName} left room: ${roomId}`);
  });

  // Send message to room
  socket.on('send_room_message', async (data) => {
    const { roomId, content } = data;
    try {
      const Message = require('./models/Message');
      const message = new Message({
        room: roomId,
        sender: socket.userId,
        content
      });
      await message.save();

      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'name');

      io.to(roomId).emit('receive_room_message', populatedMessage);
    } catch (err) {
      console.error('Message error:', err.message);
    }
  });

  // Send direct message
  socket.on('send_direct_message', async (data) => {
    const { conversationId, recipientId, content } = data;
    try {
      const Direct = require('./models/Direct');
      const conversation = await Direct.findById(conversationId);

      if (!conversation) return;

      const newMessage = {
        sender: socket.userId,
        content,
        readBy: [socket.userId]
      };

      conversation.messages.push(newMessage);
      conversation.lastMessage = content;
      conversation.lastMessageAt = new Date();
      await conversation.save();

      const messageToSend = {
        conversationId,
        message: {
          ...newMessage,
          senderName: socket.userName
        }
      };

      // Send to recipient if online
      const recipientSocketId = onlineUsers.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('receive_direct_message', messageToSend);
      }

      // Send back to sender
      socket.emit('receive_direct_message', messageToSend);

    } catch (err) {
      console.error('Direct message error:', err.message);
    }
  });

  // Typing indicator
  socket.on('typing', (data) => {
    socket.to(data.roomId).emit('user_typing', {
      userId: socket.userId,
      userName: socket.userName
    });
  });

  socket.on('stop_typing', (data) => {
    socket.to(data.roomId).emit('user_stop_typing', {
      userId: socket.userId
    });
  });

  // Disconnect
  socket.on('disconnect', async () => {
    if (socket.userId) {
      const User = require('./models/User');
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date()
      });
      onlineUsers.delete(socket.userId);
      io.emit('online_users', Array.from(onlineUsers.keys()));
      console.log(`${socket.userName} is offline`);
    }
  });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 10000,
  family: 4
})
  .then(() => {
    console.log('MongoDB connected!');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.log('Connection error:', err.message);
  });