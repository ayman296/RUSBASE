// CitiesPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { citiesAPI } from '../api';
import { Modal, ConfirmDialog, FormField, Input, Textarea, Spinner, EmptyState, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

const EMPTY = { nameEn: '', nameAr: '', descriptionEn: '', descriptionAr: '', climateAr: '', arabCommunityAr: '', accommodationCost: '', foodCost: '', transportationCost: '' };

export default function CitiesPage() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [photos, setPhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await citiesAPI.getAll().catch(() => ({ data: { data: [] } }));
    setCities(res.data.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setPhotos([]); setShowModal(true); };
  const openEdit = (c) => {
    setForm({
      nameEn: c.name?.en || '', nameAr: c.name?.ar || '',
      descriptionEn: c.description?.en || '', descriptionAr: c.description?.ar || '',
      climateAr: c.climate?.ar || '', arabCommunityAr: c.arabCommunity?.ar || '',
      accommodationCost: c.livingCosts?.accommodation?.amount || '',
      foodCost: c.livingCosts?.food?.amount || '',
      transportationCost: c.livingCosts?.transportation?.amount || ''
    });
    setEditId(c._id); setPhotos([]); setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nameEn && !form.nameAr) return toast.error('Name required');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({
        nameEn: form.nameEn, nameAr: form.nameAr,
        descriptionEn: form.descriptionEn, descriptionAr: form.descriptionAr,
        climateAr: form.climateAr, arabCommunityAr: form.arabCommunityAr,
        sourceLang: form.nameEn ? 'en' : 'ar',
        livingCosts: {
          accommodation: { amount: Number(form.accommodationCost) || 0, currency: 'USD' },
          food: { amount: Number(form.foodCost) || 0, currency: 'USD' },
          transportation: { amount: Number(form.transportationCost) || 0, currency: 'USD' },
          total: { amount: (Number(form.accommodationCost) + Number(form.foodCost) + Number(form.transportationCost)) || 0, currency: 'USD' }
        }
      }));
      photos.forEach(p => fd.append('photos', p));
      if (editId) await citiesAPI.update(editId, fd);
      else await citiesAPI.create(fd);
      toast.success(editId ? 'City updated!' : 'City created!');
      setShowModal(false); load();
    } catch (err) { toast.error('Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await citiesAPI.delete(deleteId); toast.success('City deleted'); setDeleteId(null); load(); }
    catch { toast.error('Error deleting'); }
    finally { setDeleting(false); }
  };

  const f = v => setForm(p => ({ ...p, ...v }));

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="text-xl font-bold text-gray-900">Cities</h2><p className="text-sm text-gray-500">{cities.length} cities</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Add City
        </button>
      </div>

      {loading ? <PageLoader /> : cities.length === 0 ? (
        <EmptyState icon={MapPin} title="No cities yet" action={<button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"><Plus size={15} /> Add City</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map(c => (
            <div key={c._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              {c.coverPhoto
                ? <img src={c.coverPhoto} alt="" className="w-full h-36 object-cover" />
                : <div className="w-full h-36 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center"><MapPin size={32} className="text-blue-400" /></div>
              }
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-gray-900">{c.name?.en}</h4>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={13} /></button>
                    <button onClick={() => setDeleteId(c._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={13} /></button>
                  </div>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3">{c.description?.en}</p>
                {c.livingCosts?.total?.amount > 0 && (
                  <div className="text-xs font-medium text-green-700 bg-green-50 rounded-lg px-3 py-1.5">
                    💰 ~${c.livingCosts.total.amount}/month total
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit City' : 'Add City'} width="max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Name (English)" required><Input placeholder="Moscow" value={form.nameEn} onChange={e => f({ nameEn: e.target.value })} /></FormField>
          <FormField label="Name (Arabic)"><Input placeholder="موسكو" dir="rtl" value={form.nameAr} onChange={e => f({ nameAr: e.target.value })} /></FormField>
          <FormField label="Description (English)"><Textarea rows={3} placeholder="City description..." value={form.descriptionEn} onChange={e => f({ descriptionEn: e.target.value })} /></FormField>
          <FormField label="Description (Arabic)"><Textarea rows={3} placeholder="وصف المدينة..." dir="rtl" value={form.descriptionAr} onChange={e => f({ descriptionAr: e.target.value })} /></FormField>
          <FormField label="Climate info"><Textarea rows={2} placeholder="Climate description..." value={form.climateAr} onChange={e => f({ climateAr: e.target.value })} /></FormField>
          <FormField label="Arab/Egyptian community"><Textarea rows={2} placeholder="Community presence..." value={form.arabCommunityAr} onChange={e => f({ arabCommunityAr: e.target.value })} /></FormField>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <FormField label="Accommodation ($/mo)"><Input type="number" placeholder="300" value={form.accommodationCost} onChange={e => f({ accommodationCost: e.target.value })} /></FormField>
          <FormField label="Food ($/mo)"><Input type="number" placeholder="200" value={form.foodCost} onChange={e => f({ foodCost: e.target.value })} /></FormField>
          <FormField label="Transport ($/mo)"><Input type="number" placeholder="50" value={form.transportationCost} onChange={e => f({ transportationCost: e.target.value })} /></FormField>
        </div>
        <FormField label="Photos">
          <input type="file" accept="image/*" multiple onChange={e => setPhotos(Array.from(e.target.files))}
            className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" />
        </FormField>
        <div className="flex gap-3 justify-end pt-2 border-t">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
            {saving && <Spinner size="sm" />} {editId ? 'Save Changes' : 'Create City'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} title="Delete City" message="Are you sure?" />
    </div>
  );
}
