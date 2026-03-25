import React, { useState } from 'react';
import { Languages, Search, RefreshCw, Check, Pencil } from 'lucide-react';
import { translationsAPI, universitiesAPI, citiesAPI } from '../api';
import { FormField, Input, Select, Spinner, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

const LANGS = [
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Russian' },
  { code: 'hi', label: 'Hindi' },
  { code: 'tr', label: 'Turkish' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'zh', label: 'Chinese' },
  { code: 'fa', label: 'Persian', dir: 'rtl' },
];

const STATUS_COLORS = { auto: 'bg-blue-100 text-blue-700', manual: 'bg-green-100 text-green-700', missing: 'bg-red-100 text-red-600', '': 'bg-gray-100 text-gray-500' };

export default function TranslationsPage() {
  const [model, setModel] = useState('university');
  const [recordId, setRecordId] = useState('');
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editField, setEditField] = useState(null);
  const [editLang, setEditLang] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [quickText, setQuickText] = useState('');
  const [quickResult, setQuickResult] = useState(null);
  const [quickLoading, setQuickLoading] = useState(false);

  const loadRecord = async () => {
    if (!recordId.trim()) return toast.error('Enter a record ID');
    setLoading(true);
    try {
      const res = await translationsAPI.get(model, recordId.trim());
      setRecord(res.data.data);
    } catch { toast.error('Record not found'); setRecord(null); }
    finally { setLoading(false); }
  };

  const startEdit = (field, lang, value) => { setEditField(field); setEditLang(lang); setEditValue(value); };

  const saveEdit = async () => {
    setSaving(true);
    try {
      await translationsAPI.update(model, record._id, { field: editField, lang: editLang, value: editValue });
      toast.success('Translation updated!');
      setEditField(null); setEditLang(null);
      const res = await translationsAPI.get(model, record._id);
      setRecord(res.data.data);
    } catch { toast.error('Error saving'); }
    finally { setSaving(false); }
  };

  const retranslate = async (field, sourceText, sourceLang) => {
    try {
      await translationsAPI.retranslate(model, record._id, { field, sourceText, sourceLang });
      toast.success('Re-translated!');
      const res = await translationsAPI.get(model, record._id);
      setRecord(res.data.data);
    } catch { toast.error('Error re-translating'); }
  };

  const quickTranslate = async () => {
    if (!quickText.trim()) return;
    setQuickLoading(true);
    try {
      const res = await translationsAPI.translate({ text: quickText, sourceLang: 'en' });
      setQuickResult(res.data.data);
    } catch { toast.error('Translation error'); }
    finally { setQuickLoading(false); }
  };

  const TRANSLATABLE_FIELDS = { university: ['name', 'description'], city: ['name', 'description', 'climate', 'arabCommunity'], document: ['name', 'description', 'authenticationSteps', 'notes'] };
  const fields = TRANSLATABLE_FIELDS[model] || [];

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Translation Management</h2>
        <p className="text-sm text-gray-500">View and manually override AI translations for any content</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Record Lookup */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-5">
            <h3 className="font-semibold text-gray-900 mb-4">Look Up Record</h3>
            <div className="flex gap-3">
              <Select className="w-40 flex-shrink-0" value={model} onChange={e => { setModel(e.target.value); setRecord(null); }}>
                <option value="university">University</option>
                <option value="city">City</option>
                <option value="document">Document</option>
              </Select>
              <Input placeholder="Paste record ID here..." value={recordId} onChange={e => setRecordId(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadRecord()} />
              <button onClick={loadRecord} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 flex-shrink-0">
                {loading ? <Spinner size="sm" /> : <Search size={15} />} Load
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">Get the ID from the Universities or Cities page (hover over any row)</p>
          </div>

          {loading ? <PageLoader /> : record && (
            <div className="space-y-4">
              {fields.map(field => (
                <div key={field} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b">
                    <span className="font-semibold text-gray-900 capitalize">{field}</span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${STATUS_COLORS[record[`${field}TranslationStatus`]] || ''}`}>
                        {record[`${field}TranslationStatus`] || 'unknown'}
                      </span>
                      <button onClick={() => retranslate(field, record[field]?.en || record[field]?.ar, record[field]?.en ? 'en' : 'ar')}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Re-translate with AI">
                        <RefreshCw size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="divide-y">
                    {LANGS.map(({ code, label, dir }) => {
                      const val = record[field]?.[code] || '';
                      const isEditing = editField === field && editLang === code;
                      return (
                        <div key={code} className="flex items-start gap-3 px-5 py-3">
                          <div className="w-16 flex-shrink-0 text-xs text-gray-500 pt-1">{label}</div>
                          {isEditing ? (
                            <div className="flex-1 flex gap-2">
                              <textarea dir={dir} rows={2} className="flex-1 border border-blue-400 rounded-lg px-2.5 py-1.5 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                                value={editValue} onChange={e => setEditValue(e.target.value)} autoFocus />
                              <div className="flex flex-col gap-1">
                                <button onClick={saveEdit} disabled={saving} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors">{saving ? <Spinner size="sm" /> : <Check size={14} />}</button>
                                <button onClick={() => setEditField(null)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded transition-colors text-xs">✕</button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 flex items-start gap-2 group">
                              <p dir={dir} className={`text-sm flex-1 ${val ? 'text-gray-700' : 'text-gray-300 italic'}`}>{val || 'Not translated yet'}</p>
                              <button onClick={() => startEdit(field, code, val)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-blue-600 transition-all flex-shrink-0">
                                <Pencil size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Translate Tool */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-0">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Translate Tool</h3>
            <FormField label="Enter text to translate">
              <textarea rows={4} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Type any text in English..." value={quickText} onChange={e => setQuickText(e.target.value)} />
            </FormField>
            <button onClick={quickTranslate} disabled={quickLoading} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 mb-4">
              {quickLoading ? <Spinner size="sm" /> : <Languages size={15} />} Translate to All Languages
            </button>

            {quickResult && (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {LANGS.map(({ code, label, dir }) => (
                  <div key={code} className="flex gap-2 text-xs">
                    <span className="text-gray-400 w-14 flex-shrink-0 pt-0.5">{label}</span>
                    <span dir={dir} className="text-gray-700 flex-1">{quickResult[code] || '—'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
