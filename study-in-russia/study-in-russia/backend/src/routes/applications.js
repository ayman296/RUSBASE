const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { upload, uploadToCloudinary } = require('../middleware/upload');
const { sendPushNotification } = require('../utils/notifications');

const STATUS_LABELS = {
  ar: { submitted: 'تم التقديم', under_review: 'قيد المراجعة', conditionally_accepted: 'قبول مبدئي', complete: 'مكتمل', rejected: 'مرفوض' },
  en: { submitted: 'Submitted', under_review: 'Under Review', conditionally_accepted: 'Conditionally Accepted', complete: 'Complete', rejected: 'Rejected' },
  ru: { submitted: 'Подано', under_review: 'На рассмотрении', conditionally_accepted: 'Условно принято', complete: 'Завершено', rejected: 'Отклонено' }
};

// Student: Get my application
router.get('/my', protect, async (req, res) => {
  try {
    const apps = await Application.find({ student: req.user._id })
      .populate('university', 'name photos city')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: apps });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Student: Submit application
router.post('/', protect, upload.array('documents', 10), async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const { universityId, specializationId, degreeLevel, fullName, nationality, phone, email } = body;

    const University = require('../models/University');
    const uni = await University.findById(universityId);
    if (!uni) return res.status(404).json({ success: false, message: 'University not found' });

    const spec = uni.specializations.id(specializationId);

    // Upload documents
    let uploadedDocs = [];
    if (req.files?.length) {
      uploadedDocs = await Promise.all(req.files.map(async (f) => {
        const result = await uploadToCloudinary(f.buffer, 'applications');
        return { name: f.originalname, fileUrl: result.secure_url, fileType: f.mimetype.startsWith('image') ? 'image' : 'document' };
      }));
    }

    const user = await User.findById(req.user._id);

    const application = await Application.create({
      student: req.user._id,
      university: universityId,
      specialization: spec ? { id: spec._id, name: spec.name } : {},
      degreeLevel, fullName, nationality, phone, email,
      uploadedDocuments: uploadedDocs,
      studentLanguage: user.preferredLanguage || 'ar',
      statusHistory: [{ status: 'submitted', note: 'Application submitted by student' }]
    });

    // Send push notification
    if (user.fcmToken) {
      const lang = user.preferredLanguage || 'ar';
      const title = lang === 'ar' ? 'تم استلام طلبك' : 'Application Received';
      const body = lang === 'ar' ? 'تم استلام طلب الالتحاق بنجاح' : 'Your application has been received successfully';
      await sendPushNotification(user.fcmToken, title, body, { type: 'application', applicationId: application._id.toString() });
    }

    res.status(201).json({ success: true, data: application });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Get all applications
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, university, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (university) query.university = university;
    if (search) query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];

    const apps = await Application.find(query)
      .populate('university', 'name city')
      .populate('student', 'fullName email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(query);
    res.json({ success: true, data: apps, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Get single application
router.get('/:id', protect, async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate('university', 'name photos city')
      .populate('student', 'fullName email phone preferredLanguage fcmToken');

    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (req.user.role !== 'admin' && app.student._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    res.json({ success: true, data: app });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Update status
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, note } = req.body;
    const app = await Application.findById(req.params.id).populate('student');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    app.status = status;
    app.statusHistory.push({ status, note: note || '', updatedAt: new Date() });
    await app.save();

    // Push notification to student in their language
    const student = app.student;
    if (student?.fcmToken) {
      const lang = student.preferredLanguage || 'ar';
      const statusLabel = STATUS_LABELS[lang]?.[status] || STATUS_LABELS.en[status];
      const title = lang === 'ar' ? 'تحديث طلبك' : 'Application Update';
      const body = lang === 'ar'
        ? `تم تحديث حالة طلبك إلى: ${statusLabel}`
        : `Your application status updated to: ${statusLabel}`;
      await sendPushNotification(student.fcmToken, title, body, { type: 'status_update', applicationId: app._id.toString() });
    }

    res.json({ success: true, data: app });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Update document status
router.put('/:id/documents/:docId', protect, adminOnly, async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    const doc = app.uploadedDocuments.id(req.params.docId);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    doc.status = req.body.status;
    await app.save();
    res.json({ success: true, data: app });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Admin: Stats
router.get('/admin/stats', protect, adminOnly, async (req, res) => {
  try {
    const stats = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const total = await Application.countDocuments();
    res.json({ success: true, data: { stats, total } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
