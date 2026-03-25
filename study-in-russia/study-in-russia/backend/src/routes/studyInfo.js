const express = require('express');
const router = express.Router();
const StudyInfo = require('../models/StudyInfo');
const { protect, adminOnly } = require('../middleware/auth');
const { translateToAllLanguages } = require('../utils/translationService');

router.get('/', async (req, res) => {
  try {
    let info = await StudyInfo.findOne();
    if (!info) info = await StudyInfo.create({});
    res.json({ success: true, data: info });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const { overviewAr, overviewEn, sourceLang = 'ar', sections, retranslate, ...rest } = req.body;
    let info = await StudyInfo.findOne();
    if (!info) info = new StudyInfo();

    if (overviewAr || overviewEn) {
      const src = overviewAr ? 'ar' : 'en';
      info.overview = await translateToAllLanguages(src === 'ar' ? overviewAr : overviewEn, src);
      info.overviewTranslationStatus = 'auto';
    }

    // Translate sections
    if (sections) {
      info.sections = await Promise.all(sections.map(async (sec) => {
        if (sec.retranslate || !sec._id) {
          const [titleT, contentT] = await Promise.all([
            translateToAllLanguages(sec.titleAr || sec.titleEn, sec.titleAr ? 'ar' : 'en'),
            translateToAllLanguages(sec.contentAr || sec.contentEn, sec.contentAr ? 'ar' : 'en')
          ]);
          return { ...sec, title: titleT, titleTranslationStatus: 'auto', content: contentT, contentTranslationStatus: 'auto' };
        }
        return sec;
      }));
    }

    Object.assign(info, rest);
    await info.save();
    res.json({ success: true, data: info });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/manual-translation', protect, adminOnly, async (req, res) => {
  try {
    const { field, lang, value } = req.body;
    const info = await StudyInfo.findOne();
    if (info[field]) {
      info[field][lang] = value;
      if (info[`${field}TranslationStatus`] !== undefined) info[`${field}TranslationStatus`] = 'manual';
      await info.save();
    }
    res.json({ success: true, data: info });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
