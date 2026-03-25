import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Star, Building2 } from 'lucide-react';
import { universitiesAPI, citiesAPI } from '../api';
import { Modal, ConfirmDialog, FormField, Input, Textarea, Select, Spinner, EmptyState, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

const EMPTY_FORM = { nameEn: '', nameAr: '', descriptionEn: '', descriptionAr: '', cityId: '', ranking: '', website: '', housingAvailable: false, housingCost: '', isFeatured: false };

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photos, setPhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [unis, c] = await Promise.all([
      universitiesAPI.getAll({ search, city: cityFilter, limit: 100 }).catch(() => ({ data: { data: [] } })),
      citiesAPI.getAll().catch(() => ({ data: { data: [] } }))
    ]);
    setUniversities(unis.data.data || []);
    setCities(c.data.data || []);
    setLoading(false);
  }, [search, cityFilter]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY_FORM); setEditingId(null); setPhotos([]); setShowModal(true); };
  const openEdit = (u) => {
    setForm({
      nameEn: u.name?.en || '', nameAr: u.name?.ar || '',
      descriptionEn: u.description?.en || '', descriptionAr: u.description?.ar || '',
      cityId: u.city?._id || u.city || '', ranking: u.ranking || '',
      website: u.website || '', housingAvailable: u.housingAvailable || false,
      housingCost: u.housingCost || '', isFeatured: u.isFeatured || false
    });
    setEditingId(u._id); setPhotos([]); setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nameEn && !form.nameAr) return toast.error('Name is required');
    if (!form.cityId) return toast.error('City is required');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({
        nameEn: form.nameEn, nameAr: form.nameAr,
        descriptionEn: form.descriptionEn, descriptionAr: form.descriptionAr,
        city: form.cityId, ranking: form.ranking ? Number(form.ranking) : undefined,
        website: form.website, housingAvailable: form.housingAvailable,
        housingCost: form.housingCost ? Number(form.housingCost) : undefined,
        isFeatured: form.isFeatured, sourceLang: form.nameEn ? 'en' : 'ar'
      }));
      photos.forEach(p => fd.append('photos', p));
      if (editingId) await universitiesAPI.update(editingId, fd);
      else await universitiesAPI.create(fd);
      toast.success(editingId ? 'University updated!' : 'University created!');
      setShowModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await universitiesAPI.delete(deleteId);
      toast.success('University deleted');
      setDeleteId(null); load();
    } catch { toast.error('Error deleting'); }
    finally { setDeleting(false); }
  };

  const f = v => { setForm(p => ({ ...p, ...v })); };

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Universities</h2>
          <p className="text-sm text-gray-500">{universities.length} universities</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Add University
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search universities..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={cityFilter} onChange={e => setCityFilter(e.target.value)}
        >
          <option value="">All Cities</option>
          {cities.map(c => <option key={c._id} value={c._id}>{c.name?.en}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? <PageLoader /> : universities.length === 0 ? (
        <EmptyState icon={Building2} title="No universities yet" description="Add your first university to get started" action={
          <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
            <Plus size={15} /> Add University
          </button>
        } />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['University', 'City', 'Ranking', 'Specializations', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {universities.map(u => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.coverPhoto
                        ? <img src={u.coverPhoto} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                        : <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0"><Building2 size={16} className="text-blue-600" /></div>
                      }
                      <div>
                        <div className="font-medium text-gray-900 flex items-center gap-1">
                          {u.name?.en || u.name?.ar}
                          {u.isFeatured && <Star size={12} className="text-yellow-500 fill-yellow-500" />}
                        </div>
                        <div className="text-xs text-gray-400">{u.name?.ar}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{u.city?.name?.en || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{u.ranking || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{u.specializations?.length || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/universities/${u._id}`} className="text-xs text-blue-600 hover:text-blue-700 font-medium">Manage</Link>
                      <button onClick={() => openEdit(u)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => setDeleteId(u._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Edit University' : 'Add University'} width="max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Name (English)" required>
            <Input placeholder="e.g. Moscow State University" value={form.nameEn} onChange={e => f({ nameEn: e.target.value })} />
          </FormField>
          <FormField label="Name (Arabic)">
            <Input placeholder="اسم الجامعة" dir="rtl" value={form.nameAr} onChange={e => f({ nameAr: e.target.value })} />
          </FormField>
          <FormField label="Description (English)" error="">
            <Textarea rows={3} placeholder="University description..." value={form.descriptionEn} onChange={e => f({ descriptionEn: e.target.value })} />
          </FormField>
          <FormField label="Description (Arabic)">
            <Textarea rows={3} placeholder="وصف الجامعة..." dir="rtl" value={form.descriptionAr} onChange={e => f({ descriptionAr: e.target.value })} />
          </FormField>
          <FormField label="City" required>
            <Select value={form.cityId} onChange={e => f({ cityId: e.target.value })}>
              <option value="">Select city...</option>
              {cities.map(c => <option key={c._id} value={c._id}>{c.name?.en}</option>)}
            </Select>
          </FormField>
          <FormField label="Ranking">
            <Input type="number" placeholder="e.g. 1" value={form.ranking} onChange={e => f({ ranking: e.target.value })} />
          </FormField>
          <FormField label="Website">
            <Input placeholder="https://..." value={form.website} onChange={e => f({ website: e.target.value })} />
          </FormField>
          <FormField label="Housing Cost / month (USD)">
            <Input type="number" placeholder="e.g. 150" value={form.housingCost} onChange={e => f({ housingCost: e.target.value })} />
          </FormField>
        </div>
        <div className="flex gap-4 mb-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.housingAvailable} onChange={e => f({ housingAvailable: e.target.checked })} className="rounded" />
            Housing Available
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isFeatured} onChange={e => f({ isFeatured: e.target.checked })} className="rounded" />
            Featured
          </label>
        </div>
        <FormField label="Photos">
          <input type="file" accept="image/*" multiple onChange={e => setPhotos(Array.from(e.target.files))}
            className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" />
          {photos.length > 0 && <p className="text-xs text-gray-400 mt-1">{photos.length} photo(s) selected</p>}
        </FormField>
        <p className="text-xs text-blue-600 bg-blue-50 rounded-lg px-3 py-2 mb-4">
          🌐 Content will be auto-translated to all 9 languages using AI
        </p>
        <div className="flex gap-3 justify-end pt-2 border-t">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
            {saving && <Spinner size="sm" />} {editingId ? 'Save Changes' : 'Create University'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete University" message="This will permanently delete the university and all its specializations. Are you sure?" />
    </div>
  );
}
