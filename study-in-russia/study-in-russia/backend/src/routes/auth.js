const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, phone, nationality, preferredLanguage } = req.body;
    if (!fullName || !email || !password)
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ fullName, email, password, phone, nationality, preferredLanguage: preferredLanguage || 'ar' });
    const token = generateToken({ id: user._id, role: 'user' });

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, preferredLanguage: user.preferredLanguage }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.isActive)
      return res.status(401).json({ success: false, message: 'Account deactivated' });

    const token = generateToken({ id: user._id, role: 'user' });
    res.json({
      success: true,
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, preferredLanguage: user.preferredLanguage, phone: user.phone, nationality: user.nationality }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/admin/login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD)
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    const token = generateToken({ id: 'admin', role: 'admin' });
    res.json({ success: true, token, user: { id: 'admin', role: 'admin', email } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin')
      return res.json({ success: true, user: { id: 'admin', role: 'admin', email: process.env.ADMIN_EMAIL } });
    res.json({ success: true, user: req.user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/auth/profile - update user profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { fullName, phone, nationality, preferredLanguage, fcmToken } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName, phone, nationality, preferredLanguage, fcmToken },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/auth/password
router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.matchPassword(currentPassword)))
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/auth/fcm-token - update FCM token for push notifications
router.put('/fcm-token', protect, async (req, res) => {
  try {
    const { fcmToken } = req.body;
    await User.findByIdAndUpdate(req.user._id, { fcmToken });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
