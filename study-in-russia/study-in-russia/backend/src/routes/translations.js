const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { translateToAllLanguages } = require('../utils/translationService');
const University = require('../models/University');
const City = require('../models/City');
const Document = require('../models/Document');

const MODEL_MAP = { university: University, city: City, document: Document };

// GET /api/translations/:model/:id - Get all translations for a record
router.get('/:model/:id', protect, adminOnly, async (req, res) => {
  try {
    const Model = MODEL_MAP[req.params.model];
    if (!Model) return res.status(400).json({ success: false, message: 'Invalid model' });
    const record = await Model.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: record });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PUT /api/translations/:model/:id - Update manual translation
router.put('/:model/:id', protect, adminOnly, async (req, res) => {
  try {
    const { field, lang, value } = req.body;
    const Model = MODEL_MAP[req.params.model];
    if (!Model) return res.status(400).json({ success: false, message: 'Invalid model' });

    const record = await Model.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    if (record[field] && record[field][lang] !== undefined) {
      record[field][lang] = value;
      if (record[`${field}TranslationStatus`] !== undefined) {
        record[`${field}TranslationStatus`] = 'manual';
      }
      await record.save();
    }
    res.json({ success: true, data: record });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/translations/:model/:id/retranslate - Re-run AI translation
router.post('/:model/:id/retranslate', protect, adminOnly, async (req, res) => {
  try {
    const { field, sourceText, sourceLang = 'ar' } = req.body;
    const Model = MODEL_MAP[req.params.model];
    const record = await Model.findById(req.params.id);

    const translations = await translateToAllLanguages(sourceText, sourceLang);
    record[field] = translations;
    if (record[`${field}TranslationStatus`] !== undefined) record[`${field}TranslationStatus`] = 'auto';
    await record.save();

    res.json({ success: true, data: record });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/translations/translate - Quick translate any text
router.post('/translate', protect, adminOnly, async (req, res) => {
  try {
    const { text, sourceLang = 'ar' } = req.body;
    const translations = await translateToAllLanguages(text, sourceLang);
    res.json({ success: true, data: translations });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
