const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['student', 'admin'], required: true },
  content: { type: String },
  fileUrl: { type: String },
  fileType: { type: String, enum: ['image', 'document', 'text'] },
  fileName: { type: String },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true });

const conversationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  messages: [messageSchema],
  lastMessage: {
    content: String,
    sender: String,
    createdAt: Date
  },
  unreadByAdmin: { type: Number, default: 0 },
  unreadByStudent: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

conversationSchema.index({ student: 1 });
conversationSchema.index({ updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
