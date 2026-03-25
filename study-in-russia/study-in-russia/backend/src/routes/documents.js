// documents.js
const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const { protect, adminOnly } = require('../middleware/auth');
const { translateToAllLanguages } = require('../utils/translationService');

router.get('/', async (req, res) => {
  try {
    const { degree } = req.query;
    const query = { isActive: true };
    if (degree && degree !== 'all') query.$or = [{ degreeLevel: degree }, { degreeLevel: 'all' }];
    const docs = await Document.find(query).sort({ degreeLevel: 1, order: 1 });
    res.json({ success: true, data: docs });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { nameAr, nameEn, descriptionAr, authenticationStepsAr, notesAr, sourceLang = 'ar', ...rest } = req.body;
    const src = sourceLang;
    const [nameT, descT, authT, notesT] = await Promise.all([
      translateToAllLanguages(src === 'ar' ? nameAr : nameEn, src),
      translateToAllLanguages(descriptionAr, src),
      translateToAllLanguages(authenticationStepsAr, src),
      translateToAllLanguages(notesAr, src)
    ]);
    const doc = await Document.create({
      name: nameT, nameTranslationStatus: 'auto',
      description: descT, descriptionTranslationStatus: 'auto',
      authenticationSteps: authT, authenticationStepsTranslationStatus: 'auto',
      notes: notesT, notesTranslationStatus: 'auto',
      ...rest
    });
    res.status(201).json({ success: true, data: doc });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { retranslate, sourceLang = 'ar', nameAr, nameEn, descriptionAr, manualTranslations, ...rest } = req.body;
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (retranslate && (nameAr || nameEn)) {
      doc.name = await translateToAllLanguages(sourceLang === 'ar' ? nameAr : nameEn, sourceLang);
      doc.nameTranslationStatus = 'auto';
    }
    if (manualTranslations) {
      const { field, lang, value } = manualTranslations;
      if (doc[field]) { doc[field][lang] = value; doc[`${field}TranslationStatus`] = 'manual'; }
    }
    Object.assign(doc, rest);
    await doc.save();
    res.json({ success: true, data: doc });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Document.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
