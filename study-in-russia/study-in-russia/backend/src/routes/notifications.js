const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { sendPushNotification, sendMulticastNotification } = require('../utils/notifications');
const { translateToAllLanguages } = require('../utils/translationService');

// Admin: Send notification to all users or specific user
router.post('/send', protect, adminOnly, async (req, res) => {
  try {
    const { titleAr, titleEn, bodyAr, bodyEn, userId, type = 'announcement' } = req.body;

    if (userId) {
      // Send to specific user
      const user = await User.findById(userId);
      if (!user?.fcmToken) return res.status(400).json({ success: false, message: 'User has no FCM token' });

      const lang = user.preferredLanguage || 'ar';
      const title = lang === 'ar' ? titleAr : (titleEn || titleAr);
      const body = lang === 'ar' ? bodyAr : (bodyEn || bodyAr);
      await sendPushNotification(user.fcmToken, title, body, { type });
      return res.json({ success: true, message: 'Notification sent to user' });
    }

    // Send to all users - translate to each language
    const users = await User.find({ isActive: true, fcmToken: { $exists: true, $ne: null } });
    const langGroups = {};
    users.forEach(u => {
      const lang = u.preferredLanguage || 'ar';
      if (!langGroups[lang]) langGroups[lang] = [];
      langGroups[lang].push(u.fcmToken);
    });

    // Translate title and body to all languages needed
    const [titleTranslations, bodyTranslations] = await Promise.all([
      translateToAllLanguages(titleAr || titleEn, titleAr ? 'ar' : 'en'),
      translateToAllLanguages(bodyAr || bodyEn, bodyAr ? 'ar' : 'en')
    ]);

    await Promise.all(Object.entries(langGroups).map(([lang, tokens]) => {
      const title = titleTranslations[lang] || titleTranslations.en || titleAr;
      const body = bodyTranslations[lang] || bodyTranslations.en || bodyAr;
      return sendMulticastNotification(tokens, title, body, { type });
    }));

    res.json({ success: true, message: `Notification sent to ${users.length} users` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
