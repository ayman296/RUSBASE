const mongoose = require('mongoose');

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

const citySchema = new mongoose.Schema({
  name: multiLangField(),
  nameTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  description: multiLangField(),
  descriptionTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  climate: multiLangField(),
  climateTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  arabCommunity: multiLangField(), // Info about Arab/Egyptian community
  arabCommunityTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  photos: [{ type: String }],
  coverPhoto: { type: String },
  livingCosts: {
    accommodation: { amount: Number, currency: { type: String, default: 'USD' } },
    food: { amount: Number, currency: { type: String, default: 'USD' } },
    transportation: { amount: Number, currency: { type: String, default: 'USD' } },
    total: { amount: Number, currency: { type: String, default: 'USD' } }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('City', citySchema);
