const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { upload, uploadToCloudinary } = require('../middleware/upload');
const { sendPushNotification } = require('../utils/notifications');

// Student: Get or create my conversation
router.get('/my', protect, async (req, res) => {
  try {
    let conv = await Conversation.findOne({ student: req.user._id });
    if (!conv) {
      conv = await Conversation.create({ student: req.user._id, messages: [] });
    }
    res.json({ success: true, data: conv });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Student: Send message
router.post('/my/message', protect, upload.single('file'), async (req, res) => {
  try {
    let conv = await Conversation.findOne({ student: req.user._id });
    if (!conv) conv = await Conversation.create({ student: req.user._id, messages: [] });

    let fileUrl, fileType, fileName;
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, 'chat');
      fileUrl = result.secure_url;
      fileType = req.file.mimetype.startsWith('image') ? 'image' : 'document';
      fileName = req.file.originalname;
    }

    const message = {
      sender: 'student',
      content: req.body.content || '',
      fileUrl, fileType, fileName
    };

    conv.messages.push(message);
    conv.lastMessage = { content: req.body.content || (fileType || ''), sender: 'student', createdAt: new Date() };
    conv.unreadByAdmin += 1;
    await conv.save();

    // Notify via Socket.IO
    const io = req.app.get('io');
    io.to('admin').emit('new_message', { conversationId: conv._id, message, studentId: req.user._id });

    res.json({ success: true, data: message });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Student: Mark admin messages as read
router.put('/my/read', protect, async (req, res) => {
  try {
    await Conversation.findOneAndUpdate(
      { student: req.user._id },
      { unreadByStudent: 0, $set: { 'messages.$[elem].isRead': true } },
      { arrayFilters: [{ 'elem.sender': 'admin', 'elem.isRead': false }] }
    );
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Get all conversations
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const convs = await Conversation.find()
      .populate('student', 'fullName email preferredLanguage')
      .sort({ updatedAt: -1 });
    res.json({ success: true, data: convs });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Get specific conversation
router.get('/:id', protect, adminOnly, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id).populate('student', 'fullName email preferredLanguage fcmToken');
    if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found' });
    res.json({ success: true, data: conv });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Reply to conversation
router.post('/:id/reply', protect, adminOnly, upload.single('file'), async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id).populate('student');
    if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found' });

    let fileUrl, fileType, fileName;
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, 'chat');
      fileUrl = result.secure_url;
      fileType = req.file.mimetype.startsWith('image') ? 'image' : 'document';
      fileName = req.file.originalname;
    }

    const message = { sender: 'admin', content: req.body.content || '', fileUrl, fileType, fileName };
    conv.messages.push(message);
    conv.lastMessage = { content: req.body.content || '', sender: 'admin', createdAt: new Date() };
    conv.unreadByStudent += 1;
    conv.unreadByAdmin = 0;
    await conv.save();

    // Push notification to student
    const student = conv.student;
    if (student?.fcmToken) {
      const lang = student.preferredLanguage || 'ar';
      const title = lang === 'ar' ? 'رسالة جديدة من المستشار' : 'New message from consultant';
      const body = req.body.content?.substring(0, 100) || (lang === 'ar' ? 'تم إرسال ملف' : 'File sent');
      await sendPushNotification(student.fcmToken, title, body, { type: 'chat', conversationId: conv._id.toString() });
    }

    // Socket.IO notify student
    const io = req.app.get('io');
    io.to(`student_${student._id}`).emit('new_message', { message });

    res.json({ success: true, data: message });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Mark conversation as read
router.put('/:id/read', protect, adminOnly, async (req, res) => {
  try {
    await Conversation.findByIdAndUpdate(req.params.id, { unreadByAdmin: 0 });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
