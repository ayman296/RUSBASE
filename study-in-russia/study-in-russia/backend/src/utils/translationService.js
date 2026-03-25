const axios = require('axios');
const { SUPPORTED_LANGUAGES } = require('./multilingual');

const GOOGLE_TRANSLATE_URL = 'https://translation.googleapis.com/language/translate/v2';

/**
 * Translate text to all 9 languages using Google Translate API
 * @param {string} text - Source text
 * @param {string} sourceLang - Source language code ('ar' or 'en')
 * @returns {object} - Object with all 9 language translations
 */
const translateToAllLanguages = async (text, sourceLang = 'en') => {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  
  if (!text || !text.trim()) {
    const empty = {};
    SUPPORTED_LANGUAGES.forEach(lang => { empty[lang] = ''; });
    return empty;
  }

  const translations = { [sourceLang]: text };
  const targetLangs = SUPPORTED_LANGUAGES.filter(lang => lang !== sourceLang);

  try {
    // Google Translate API supports batch translation
    const promises = targetLangs.map(async (targetLang) => {
      try {
        const response = await axios.post(`${GOOGLE_TRANSLATE_URL}?key=${apiKey}`, {
          q: text,
          source: sourceLang === 'zh' ? 'zh-CN' : sourceLang,
          target: targetLang === 'zh' ? 'zh-CN' : targetLang,
          format: 'text'
        });
        return {
          lang: targetLang,
          text: response.data.data.translations[0].translatedText
        };
      } catch (err) {
        console.error(`Translation error for ${targetLang}:`, err.message);
        return { lang: targetLang, text: '' };
      }
    });

    const results = await Promise.all(promises);
    results.forEach(({ lang, text }) => {
      translations[lang] = text;
    });

    return translations;
  } catch (error) {
    console.error('Translation service error:', error.message);
    // Return source text for source lang, empty for others
    const fallback = {};
    SUPPORTED_LANGUAGES.forEach(lang => {
      fallback[lang] = lang === sourceLang ? text : '';
    });
    return fallback;
  }
};

/**
 * Translate a single text to a specific language
 */
const translateText = async (text, targetLang, sourceLang = 'en') => {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  
  if (!text || targetLang === sourceLang) return text;
  
  try {
    const response = await axios.post(`${GOOGLE_TRANSLATE_URL}?key=${apiKey}`, {
      q: text,
      source: sourceLang === 'zh' ? 'zh-CN' : sourceLang,
      target: targetLang === 'zh' ? 'zh-CN' : targetLang,
      format: 'text'
    });
    return response.data.data.translations[0].translatedText;
  } catch (error) {
    console.error(`Translation error:`, error.message);
    return text;
  }
};

/**
 * Auto-translate multiple text fields at once
 * @param {object} fields - { fieldName: { text, sourceLang } }
 * @returns {object} - { fieldName: { ar, en, ru, ... } }
 */
const translateFields = async (fields) => {
  const results = {};
  const promises = Object.entries(fields).map(async ([fieldName, { text, sourceLang }]) => {
    const translations = await translateToAllLanguages(text, sourceLang);
    results[fieldName] = translations;
  });
  await Promise.all(promises);
  return results;
};

module.exports = { translateToAllLanguages, translateText, translateFields };
