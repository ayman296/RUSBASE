import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2, Building2 } from 'lucide-react';
import { universitiesAPI } from '../api';
import { Modal, ConfirmDialog, FormField, Input, Textarea, Select, Spinner, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

const SPEC_EMPTY = { nameEn: '', nameAr: '', annualTuition: '', currency: 'USD', duration: '', degree: 'bachelor' };

export default function UniversityDetailPage() {
  const { id } = useParams();
  const [university, setUniversity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSpec, setShowSpec] = useState(false);
  const [editSpecId, setEditSpecId] = useState(null);
  const [specForm, setSpecForm] = useState(SPEC_EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteSpecId, setDeleteSpecId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    const res = await universitiesAPI.getOne(id).catch(() => null);
    setUniversity(res?.data?.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const openAddSpec = () => { setSpecForm(SPEC_EMPTY); setEditSpecId(null); setShowSpec(true); };
  const openEditSpec = (s) => {
    setSpecForm({ nameEn: s.name?.en || '', nameAr: s.name?.ar || '', annualTuition: s.annualTuition || '', currency: s.currency || 'USD', duration: s.duration || '', degree: s.degree || 'bachelor' });
    setEditSpecId(s._id); setShowSpec(true);
  };

  const handleSaveSpec = async () => {
    if (!specForm.nameEn && !specForm.nameAr) return toast.error('Name required');
    if (!specForm.annualTuition) return toast.error('Tuition required');
    setSaving(true);
    try {
      const data = {
        nameEn: specForm.nameEn, nameAr: specForm.nameAr,
        annualTuition: Number(specForm.annualTuition), currency: specForm.currency,
        duration: specForm.duration, degree: specForm.degree,
        sourceLang: specForm.nameEn ? 'en' : 'ar'
      };
      if (editSpecId) await universitiesAPI.updateSpecialization(id, editSpecId, data);
      else await universitiesAPI.addSpecialization(id, data);
      toast.success(editSpecId ? 'Specialization updated!' : 'Specialization added!');
      setShowSpec(false); load();
    } catch (err) { toast.error('Error saving specialization'); }
    finally { setSaving(false); }
  };

  const handleDeleteSpec = async () => {
    setDeleting(true);
    try {
      await universitiesAPI.deleteSpecialization(id, deleteSpecId);
      toast.success('Specialization deleted');
      setDeleteSpecId(null); load();
    } catch { toast.error('Error deleting'); }
    finally { setDeleting(false); }
  };

  const sf = v => setSpecForm(p => ({ ...p, ...v }));

  if (loading) return <PageLoader />;
  if (!university) return <div className="text-center py-20 text-gray-500">University not found</div>;

  const DEGREE_COLORS = { bachelor: 'bg-blue-100 text-blue-700', master: 'bg-purple-100 text-purple-700', phd: 'bg-green-100 text-green-700' };

  return (
    <div className="fade-in max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/universities" className="text-gray-400 hover:text-gray-600 transition-colors"><ArrowLeft size={20} /></Link>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{university.name?.en || university.name?.ar}</h2>
          <p className="text-sm text-gray-500">{university.city?.name?.en} · Ranking #{university.ranking || '—'}</p>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <div className="flex gap-5">
          {university.coverPhoto && <img src={university.coverPhoto} alt="" className="w-32 h-24 object-cover rounded-xl flex-shrink-0" />}
          <div className="flex-1">
            <p className="text-sm text-gray-600 mb-3">{university.description?.en}</p>
            <div className="flex flex-wrap gap-3 text-sm text-gray-600">
              {university.website && <a href={university.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs">{university.website}</a>}
              {university.housingAvailable && <span className="bg-green-50 text-green-700 px-2.5 py-0.5 rounded-full text-xs">🏠 Housing ${university.housingCost}/mo</span>}
              <span className="bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full text-xs">{university.specializations?.length || 0} specializations</span>
            </div>
          </div>
        </div>

        {/* Photos */}
        {university.photos?.length > 0 && (
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {university.photos.map((p, i) => <img key={i} src={p} alt="" className="h-16 w-24 object-cover rounded-lg flex-shrink-0" />)}
          </div>
        )}
      </div>

      {/* Specializations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="font-semibold text-gray-900">Specializations</h3>
          <button onClick={openAddSpec} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700 transition-colors">
            <Plus size={14} /> Add Specialization
          </button>
        </div>

        {university.specializations?.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">No specializations yet. Add one to get started.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Specialization', 'Degree', 'Duration', 'Annual Tuition', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {university.specializations?.map(s => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{s.name?.en || s.name?.ar}</div>
                    <div className="text-xs text-gray-400">{s.name?.ar}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${DEGREE_COLORS[s.degree] || 'bg-gray-100 text-gray-600'}`}>
                      {s.degree}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.duration || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">${s.annualTuition?.toLocaleString()} {s.currency}/yr</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEditSpec(s)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={13} /></button>
                      <button onClick={() => setDeleteSpecId(s._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Specialization Modal */}
      <Modal open={showSpec} onClose={() => setShowSpec(false)} title={editSpecId ? 'Edit Specialization' : 'Add Specialization'} width="max-w-lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Name (English)" required>
              <Input placeholder="e.g. Medicine" value={specForm.nameEn} onChange={e => sf({ nameEn: e.target.value })} />
            </FormField>
            <FormField label="Name (Arabic)">
              <Input placeholder="مثال: طب بشري" dir="rtl" value={specForm.nameAr} onChange={e => sf({ nameAr: e.target.value })} />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Degree" required>
              <Select value={specForm.degree} onChange={e => sf({ degree: e.target.value })}>
                <option value="bachelor">Bachelor</option>
                <option value="master">Master</option>
                <option value="phd">PhD</option>
              </Select>
            </FormField>
            <FormField label="Annual Tuition" required>
              <Input type="number" placeholder="5000" value={specForm.annualTuition} onChange={e => sf({ annualTuition: e.target.value })} />
            </FormField>
            <FormField label="Currency">
              <Select value={specForm.currency} onChange={e => sf({ currency: e.target.value })}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="RUB">RUB</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Duration">
            <Input placeholder="e.g. 4 years" value={specForm.duration} onChange={e => sf({ duration: e.target.value })} />
          </FormField>
        </div>
        <div className="flex gap-3 justify-end pt-4 border-t mt-4">
          <button onClick={() => setShowSpec(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleSaveSpec} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
            {saving && <Spinner size="sm" />} {editSpecId ? 'Save' : 'Add'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteSpecId} onClose={() => setDeleteSpecId(null)} onConfirm={handleDeleteSpec} loading={deleting}
        title="Delete Specialization" message="Are you sure you want to delete this specialization?" />
    </div>
  );
}
