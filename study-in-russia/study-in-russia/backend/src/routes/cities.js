const express = require('express');
const router = express.Router();
const City = require('../models/City');
const { protect, adminOnly } = require('../middleware/auth');
const { upload, uploadToCloudinary } = require('../middleware/upload');
const { translateToAllLanguages } = require('../utils/translationService');

router.get('/', async (req, res) => {
  try {
    const cities = await City.find({ isActive: true }).sort({ 'name.en': 1 });
    res.json({ success: true, data: cities });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });
    res.json({ success: true, data: city });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, adminOnly, upload.array('photos', 10), async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const { nameAr, nameEn, descriptionAr, descriptionEn, climateAr, arabCommunityAr, sourceLang = 'ar', ...rest } = body;

    const src = sourceLang;
    const [nameT, descT, climateT, arabT] = await Promise.all([
      translateToAllLanguages(src === 'ar' ? nameAr : nameEn, src),
      translateToAllLanguages(src === 'ar' ? descriptionAr : descriptionEn, src),
      translateToAllLanguages(climateAr, src),
      translateToAllLanguages(arabCommunityAr, src)
    ]);

    let photoUrls = [];
    if (req.files?.length) {
      photoUrls = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer, 'cities').then(r => r.secure_url)));
    }

    const city = await City.create({
      name: nameT, nameTranslationStatus: 'auto',
      description: descT, descriptionTranslationStatus: 'auto',
      climate: climateT, climateTranslationStatus: 'auto',
      arabCommunity: arabT, arabCommunityTranslationStatus: 'auto',
      photos: photoUrls, coverPhoto: photoUrls[0] || '',
      ...rest
    });

    res.status(201).json({ success: true, data: city });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, adminOnly, upload.array('photos', 10), async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const city = await City.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    const { retranslate, sourceLang = 'ar', nameAr, nameEn, descriptionAr, manualTranslations, ...rest } = body;

    if (retranslate) {
      const src = sourceLang;
      if (nameAr || nameEn) city.name = await translateToAllLanguages(src === 'ar' ? nameAr : nameEn, src);
      if (descriptionAr) city.description = await translateToAllLanguages(descriptionAr, src);
    }
    if (manualTranslations) {
      const { field, lang, value } = manualTranslations;
      if (city[field]) { city[field][lang] = value; city[`${field}TranslationStatus`] = 'manual'; }
    }
    if (req.files?.length) {
      const newPhotos = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer, 'cities').then(r => r.secure_url)));
      city.photos = [...(city.photos || []), ...newPhotos];
    }
    Object.assign(city, rest);
    await city.save();
    res.json({ success: true, data: city });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await City.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'City deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
