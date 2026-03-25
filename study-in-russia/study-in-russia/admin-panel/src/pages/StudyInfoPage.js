// StudyInfoPage.js
import React, { useState, useEffect } from 'react';
import { Save, BookOpen } from 'lucide-react';
import { studyInfoAPI } from '../api';
import { FormField, Textarea, Spinner, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

export default function StudyInfoPage() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ overviewEn: '', studyLanguagesEn: '', preparatoryYearEn: '', generalTipsEn: '' });

  useEffect(() => {
    studyInfoAPI.get().then(res => {
      const d = res.data.data;
      setInfo(d);
      setForm({ overviewEn: d.overview?.en || '', studyLanguagesEn: d.studyLanguages?.en || '', preparatoryYearEn: d.preparatoryYear?.en || '', generalTipsEn: d.generalTips?.en || '' });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await studyInfoAPI.update({ overviewEn: form.overviewEn, sourceLang: 'en' });
      toast.success('Study info updated!');
    } catch { toast.error('Error saving'); }
    finally { setSaving(false); }
  };

  const f = v => setForm(p => ({ ...p, ...v }));

  if (loading) return <PageLoader />;

  return (
    <div className="fade-in max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="text-xl font-bold text-gray-900">Study in Russia Info Page</h2><p className="text-sm text-gray-500">Content shown in the app's main informational page</p></div>
        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
          {saving ? <Spinner size="sm" /> : <Save size={15} />} Save & Translate
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        <FormField label="Overview / Introduction">
          <Textarea rows={5} placeholder="Write a comprehensive overview about studying in Russia..." value={form.overviewEn} onChange={e => f({ overviewEn: e.target.value })} />
        </FormField>
        <FormField label="Study Languages (Russian / English)">
          <Textarea rows={3} placeholder="Describe available study languages..." value={form.studyLanguagesEn} onChange={e => f({ studyLanguagesEn: e.target.value })} />
        </FormField>
        <FormField label="Preparatory Year System">
          <Textarea rows={3} placeholder="Explain the preparatory year..." value={form.preparatoryYearEn} onChange={e => f({ preparatoryYearEn: e.target.value })} />
        </FormField>
        <FormField label="General Tips for Students">
          <Textarea rows={4} placeholder="Tips for new students coming to Russia..." value={form.generalTipsEn} onChange={e => f({ generalTipsEn: e.target.value })} />
        </FormField>

        <div className="bg-blue-50 rounded-xl p-4">
          <div className="text-sm font-medium text-blue-800 mb-2">📚 Degree Information</div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Bachelor's", duration: "4-6 years" },
              { label: "Master's", duration: "2 years" },
              { label: "PhD", duration: "3-4 years" }
            ].map(d => (
              <div key={d.label} className="bg-white rounded-lg p-3 text-center">
                <div className="font-semibold text-gray-900 text-sm">{d.label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{d.duration}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-3">💡 Content entered here will be auto-translated to all 9 app languages</p>
    </div>
  );
}
