const express = require('express');
const router = express.Router();
const University = require('../models/University');
const { protect, adminOnly } = require('../middleware/auth');
const { upload, uploadToCloudinary } = require('../middleware/upload');
const { translateToAllLanguages } = require('../utils/translationService');

// @GET /api/universities - list with filters
router.get('/', async (req, res) => {
  try {
    const { city, specialization, minPrice, maxPrice, search, featured, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (city) query.city = city;
    if (featured) query.isFeatured = true;
    if (search) {
      query.$or = [
        { 'name.ar': { $regex: search, $options: 'i' } },
        { 'name.en': { $regex: search, $options: 'i' } },
        { 'name.ru': { $regex: search, $options: 'i' } }
      ];
    }

    let universities = await University.find(query)
      .populate('city', 'name')
      .sort({ ranking: 1, isFeatured: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Filter by specialization name or price
    if (specialization) {
      universities = universities.filter(u =>
        u.specializations.some(s =>
          (s.name.ar && s.name.ar.includes(specialization)) ||
          (s.name.en && s.name.en.toLowerCase().includes(specialization.toLowerCase()))
        )
      );
    }
    if (minPrice || maxPrice) {
      universities = universities.filter(u =>
        u.specializations.some(s => {
          if (minPrice && s.annualTuition < minPrice) return false;
          if (maxPrice && s.annualTuition > maxPrice) return false;
          return true;
        })
      );
    }

    const total = await University.countDocuments(query);
    res.json({ success: true, data: universities, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/universities/search-specialization?q=medicine
router.get('/search-specialization', async (req, res) => {
  try {
    const { q, sort = 'price' } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Query required' });

    const universities = await University.find({ isActive: true }).populate('city', 'name');
    const results = [];

    universities.forEach(uni => {
      uni.specializations.forEach(spec => {
        const nameAr = spec.name?.ar || '';
        const nameEn = spec.name?.en || '';
        const nameRu = spec.name?.ru || '';
        if (
          nameAr.toLowerCase().includes(q.toLowerCase()) ||
          nameEn.toLowerCase().includes(q.toLowerCase()) ||
          nameRu.toLowerCase().includes(q.toLowerCase())
        ) {
          results.push({
            universityId: uni._id,
            universityName: uni.name,
            city: uni.city,
            ranking: uni.ranking,
            specialization: spec
          });
        }
      });
    });

    results.sort((a, b) => sort === 'price'
      ? a.specialization.annualTuition - b.specialization.annualTuition
      : (a.ranking || 999) - (b.ranking || 999)
    );

    res.json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/universities/:id
router.get('/:id', async (req, res) => {
  try {
    const university = await University.findById(req.params.id).populate('city');
    if (!university) return res.status(404).json({ success: false, message: 'University not found' });
    res.json({ success: true, data: university });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/universities - Admin only
router.post('/', protect, adminOnly, upload.array('photos', 10), async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const { nameAr, nameEn, descriptionAr, descriptionEn, sourceLang = 'ar', ...rest } = body;

    // Auto-translate
    const nameSource = sourceLang === 'ar' ? nameAr : nameEn;
    const descSource = sourceLang === 'ar' ? descriptionAr : descriptionEn;

    const [nameTranslations, descTranslations] = await Promise.all([
      translateToAllLanguages(nameSource, sourceLang),
      translateToAllLanguages(descSource, sourceLang)
    ]);

    // Upload photos
    let photoUrls = [];
    if (req.files?.length) {
      photoUrls = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer, 'universities').then(r => r.secure_url)));
    }

    const university = await University.create({
      name: nameTranslations,
      nameTranslationStatus: 'auto',
      description: descTranslations,
      descriptionTranslationStatus: 'auto',
      photos: photoUrls,
      coverPhoto: photoUrls[0] || '',
      ...rest
    });

    res.status(201).json({ success: true, data: university });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/universities/:id - Admin only
router.put('/:id', protect, adminOnly, upload.array('photos', 10), async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const university = await University.findById(req.params.id);
    if (!university) return res.status(404).json({ success: false, message: 'University not found' });

    const { nameAr, nameEn, descriptionAr, descriptionEn, sourceLang, retranslate, ...rest } = body;

    if (retranslate || nameAr || nameEn) {
      const src = sourceLang || 'ar';
      const nameSource = src === 'ar' ? nameAr : nameEn;
      if (nameSource) {
        const t = await translateToAllLanguages(nameSource, src);
        university.name = t;
        university.nameTranslationStatus = 'auto';
      }
    }
    if (retranslate || descriptionAr || descriptionEn) {
      const src = sourceLang || 'ar';
      const descSource = src === 'ar' ? descriptionAr : descriptionEn;
      if (descSource) {
        const t = await translateToAllLanguages(descSource, src);
        university.description = t;
        university.descriptionTranslationStatus = 'auto';
      }
    }

    // Manual translation override
    if (body.manualTranslations) {
      const { field, lang, value } = body.manualTranslations;
      if (university[field]) {
        university[field][lang] = value;
        university[`${field}TranslationStatus`] = 'manual';
      }
    }

    // Upload new photos
    if (req.files?.length) {
      const newPhotos = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer, 'universities').then(r => r.secure_url)));
      university.photos = [...(university.photos || []), ...newPhotos];
    }

    Object.assign(university, rest);
    await university.save();

    res.json({ success: true, data: university });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/universities/:id - Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await University.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'University deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/universities/:id/specializations - Admin only
router.post('/:id/specializations', protect, adminOnly, async (req, res) => {
  try {
    const university = await University.findById(req.params.id);
    if (!university) return res.status(404).json({ success: false, message: 'University not found' });

    const { nameAr, nameEn, descriptionAr, sourceLang = 'ar', ...rest } = req.body;
    const nameSource = sourceLang === 'ar' ? nameAr : nameEn;
    const nameTranslations = await translateToAllLanguages(nameSource, sourceLang);

    university.specializations.push({ name: nameTranslations, nameTranslationStatus: 'auto', ...rest });
    await university.save();
    res.status(201).json({ success: true, data: university });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/universities/:id/specializations/:specId - Admin only
router.put('/:id/specializations/:specId', protect, adminOnly, async (req, res) => {
  try {
    const university = await University.findById(req.params.id);
    const spec = university.specializations.id(req.params.specId);
    if (!spec) return res.status(404).json({ success: false, message: 'Specialization not found' });

    const { nameAr, nameEn, sourceLang = 'ar', retranslate, ...rest } = req.body;
    if (retranslate || nameAr || nameEn) {
      const nameSource = sourceLang === 'ar' ? nameAr : nameEn;
      const t = await translateToAllLanguages(nameSource, sourceLang);
      spec.name = t;
      spec.nameTranslationStatus = 'auto';
    }
    Object.assign(spec, rest);
    await university.save();
    res.json({ success: true, data: university });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/universities/:id/specializations/:specId - Admin only
router.delete('/:id/specializations/:specId', protect, adminOnly, async (req, res) => {
  try {
    const university = await University.findById(req.params.id);
    university.specializations.pull(req.params.specId);
    await university.save();
    res.json({ success: true, message: 'Specialization deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
