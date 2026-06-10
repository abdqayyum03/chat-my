const express = require('express');
const router = express.Router();
const Direct = require('../models/Direct');
const auth = require('../middleware/auth');

// @route   GET /api/direct
// @desc    Get all direct conversations for user
router.get('/', auth, async (req, res) => {
  try {
    const conversations = await Direct.find({
      participants: req.user.id
    })
      .populate('participants', 'name email isOnline lastSeen')
      .sort({ lastMessageAt: -1 });
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/direct/:userId
// @desc    Get or create direct conversation with a user
router.get('/:userId', auth, async (req, res) => {
  try {
    let conversation = await Direct.findOne({
      participants: { $all: [req.user.id, req.params.userId] }
    }).populate('participants', 'name email isOnline lastSeen');

    if (!conversation) {
      conversation = new Direct({
        participants: [req.user.id, req.params.userId],
        messages: []
      });
      await conversation.save();
      conversation = await Direct.findById(conversation._id)
        .populate('participants', 'name email isOnline lastSeen');
    }

    res.json(conversation);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;