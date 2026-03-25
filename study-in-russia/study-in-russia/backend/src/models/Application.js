const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
  specialization: {
    id: mongoose.Schema.Types.ObjectId,
    name: { // Store name snapshot
      ar: String, en: String, ru: String,
      hi: String, tr: String, es: String,
      fr: String, zh: String, fa: String
    }
  },
  degreeLevel: { type: String, enum: ['bachelor', 'master', 'phd'], required: true },

  // Personal info (stored as-entered by student)
  fullName: { type: String, required: true },
  nationality: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },

  // Status timeline
  status: {
    type: String,
    enum: ['submitted', 'under_review', 'conditionally_accepted', 'complete', 'rejected'],
    default: 'submitted'
  },
  statusHistory: [{
    status: String,
    note: String,
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: String, default: 'admin' }
  }],

  // Uploaded documents
  uploadedDocuments: [{
    name: { type: String },
    fileUrl: { type: String },
    fileType: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    uploadedAt: { type: Date, default: Date.now }
  }],

  adminNotes: { type: String },
  studentLanguage: { type: String, default: 'ar' }, // For sending notifications in student's language

}, { timestamps: true });

applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ university: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
