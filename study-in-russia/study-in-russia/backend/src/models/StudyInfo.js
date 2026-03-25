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

const studySectionSchema = new mongoose.Schema({
  title: multiLangField(),
  titleTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  content: multiLangField(),
  contentTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  order: { type: Number, default: 0 },
  icon: { type: String } // icon name for UI
});

const studyInfoSchema = new mongoose.Schema({
  overview: multiLangField(),
  overviewTranslationStatus: { type: String, enum: ['auto', 'manual', 'missing'], default: 'missing' },
  sections: [studySectionSchema],
  degreeInfo: {
    bachelor: {
      duration: multiLangField(),
      requirements: multiLangField(),
      translationStatus: { type: String, default: 'missing' }
    },
    master: {
      duration: multiLangField(),
      requirements: multiLangField(),
      translationStatus: { type: String, default: 'missing' }
    },
    phd: {
      duration: multiLangField(),
      requirements: multiLangField(),
      translationStatus: { type: String, default: 'missing' }
    }
  },
  studyLanguages: multiLangField(),
  preparatoryYear: multiLangField(),
  generalTips: multiLangField(),
}, { timestamps: true });

module.exports = mongoose.model('StudyInfo', studyInfoSchema);
