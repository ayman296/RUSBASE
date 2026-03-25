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

const documentSchema = new mongoose.Schema({
  name: multiLangField(),
  nameTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  description: multiLangField(),
  descriptionTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  authenticationSteps: multiLangField(),
  authenticationStepsTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  notes: multiLangField(),
  notesTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  degreeLevel: {
    type: String,
    enum: ['bachelor', 'master', 'phd', 'all'],
    required: true
  },
  isRequired: { type: Boolean, default: true },
  deadline: { type: Date },
  deadlineNote: multiLangField(),
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Document', documentSchema);
