const mongoose = require('mongoose');

const translationStatusEnum = ['auto', 'manual', 'missing'];

const multiLangField = () => ({
  ar: { type: String, default: '' },
  en: { type: String, default: '' },
  ru: { type: String, default: '' },
  hi: { type: String, default: '' },
  tr: { type: String, default: '' },
  es: { type: String, default: '' },
  fr: { type: String, default: '' },
  zh: { type: String, default: '' },
  fa: { type: String, default: '' }
});

const specializationSchema = new mongoose.Schema({
  name: multiLangField(),
  nameTranslationStatus: { type: String, enum: translationStatusEnum, default: 'missing' },
  annualTuition: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  duration: { type: String }, // e.g. "4 years"
  degree: { type: String, enum: ['bachelor', 'master', 'phd'], required: true },
  description: multiLangField(),
  isActive: { type: Boolean, default: true }
});

const universitySchema = new mongoose.Schema({
  name: multiLangField(),
  nameTranslationStatus: { type: String, enum: translationStatusEnum, default: 'missing' },
  description: multiLangField(),
  descriptionTranslationStatus: { type: String, enum: translationStatusEnum, default: 'missing' },
  city: { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true },
  ranking: { type: Number },
  website: { type: String },
  photos: [{ type: String }], // Cloudinary URLs
  coverPhoto: { type: String },
  housingAvailable: { type: Boolean, default: false },
  housingCost: { type: Number }, // Monthly in USD
  housingCostCurrency: { type: String, default: 'USD' },
  specializations: [specializationSchema],
  specificDocuments: multiLangField(), // University-specific document requirements
  specificDocumentsTranslationStatus: { type: String, enum: translationStatusEnum, default: 'missing' },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true });

// Index for search
universitySchema.index({ 'name.ar': 'text', 'name.en': 'text' });
universitySchema.index({ city: 1, ranking: 1 });

module.exports = mongoose.model('University', universitySchema);
