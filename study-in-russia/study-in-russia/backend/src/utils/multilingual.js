// All 9 supported languages
const SUPPORTED_LANGUAGES = ['ar', 'en', 'ru', 'hi', 'tr', 'es', 'fr', 'zh', 'fa'];
const RTL_LANGUAGES = ['ar', 'fa'];

// Creates a multilingual field schema object
const multilingualField = (required = false) => {
  const fieldDef = {};
  SUPPORTED_LANGUAGES.forEach(lang => {
    fieldDef[lang] = { type: String, default: '' };
  });
  if (required) {
    fieldDef['ar'] = { type: String, required: true };
  }
  return fieldDef;
};

// Extract text in a specific language with fallback to English then Arabic
const getLocalizedText = (field, lang = 'en') => {
  if (!field) return '';
  return field[lang] || field['en'] || field['ar'] || '';
};

module.exports = { SUPPORTED_LANGUAGES, RTL_LANGUAGES, multilingualField, getLocalizedText };
