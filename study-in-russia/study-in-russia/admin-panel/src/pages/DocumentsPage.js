import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, FileText } from 'lucide-react';
import { documentsAPI } from '../api';
import { Modal, ConfirmDialog, FormField, Input, Textarea, Select, Spinner, EmptyState, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

const EMPTY = { nameEn: '', nameAr: '', descriptionEn: '', authenticationStepsEn: '', notesEn: '', degreeLevel: 'bachelor', isRequired: true, order: 0 };
const DEGREE_COLORS = { bachelor: 'bg-blue-100 text-blue-700', master: 'bg-purple-100 text-purple-700', phd: 'bg-green-100 text-green-700', all: 'bg-gray-100 text-gray-600' };

export default function DocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [degreeFilter, setDegreeFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await documentsAPI.getAll({ degree: degreeFilter }).catch(() => ({ data: { data: [] } }));
    setDocs(res.data.data || []);
    setLoading(false);
  }, [degreeFilter]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setShowModal(true); };
  const openEdit = (d) => {
    setForm({ nameEn: d.name?.en || '', nameAr: d.name?.ar || '', descriptionEn: d.description?.en || '', authenticationStepsEn: d.authenticationSteps?.en || '', notesEn: d.notes?.en || '', degreeLevel: d.degreeLevel || 'bachelor', isRequired: d.isRequired !== false, order: d.order || 0 });
    setEditId(d._id); setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nameEn && !form.nameAr) return toast.error('Name required');
    setSaving(true);
    try {
      const data = { nameEn: form.nameEn, nameAr: form.nameAr, descriptionAr: form.descriptionEn, authenticationStepsAr: form.authenticationStepsEn, notesAr: form.notesEn, degreeLevel: form.degreeLevel, isRequired: form.isRequired, order: Number(form.order) || 0, sourceLang: 'en' };
      if (editId) await documentsAPI.update(editId, data);
      else await documentsAPI.create(data);
      toast.success(editId ? 'Document updated!' : 'Document created!');
      setShowModal(false); load();
    } catch { toast.error('Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await documentsAPI.delete(deleteId); toast.success('Deleted'); setDeleteId(null); load(); }
    catch { toast.error('Error'); }
    finally { setDeleting(false); }
  };

  const f = v => setForm(p => ({ ...p, ...v }));

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="text-xl font-bold text-gray-900">Required Documents</h2><p className="text-sm text-gray-500">{docs.length} documents</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"><Plus size={16} /> Add Document</button>
      </div>

      <div className="flex gap-3 mb-5">
        {['', 'bachelor', 'master', 'phd', 'all'].map(d => (
          <button key={d} onClick={() => setDegreeFilter(d)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${degreeFilter === d ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
            {d || 'All'}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : docs.length === 0 ? (
        <EmptyState icon={FileText} title="No documents yet" action={<button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"><Plus size={15} /> Add Document</button>} />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>{['Document', 'Degree Level', 'Required', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y">
              {docs.map(d => (
                <tr key={d._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{d.name?.en || d.name?.ar}</div>
                    <div className="text-xs text-gray-400 line-clamp-1">{d.description?.en}</div>
                  </td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${DEGREE_COLORS[d.degreeLevel] || 'bg-gray-100 text-gray-600'}`}>{d.degreeLevel}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${d.isRequired ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'}`}>{d.isRequired ? 'Required' : 'Optional'}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(d)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Pencil size={13} /></button>
                      <button onClick={() => setDeleteId(d._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Document' : 'Add Document'} width="max-w-xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Name (English)" required><Input placeholder="e.g. Passport" value={form.nameEn} onChange={e => f({ nameEn: e.target.value })} /></FormField>
            <FormField label="Name (Arabic)"><Input placeholder="مثال: جواز السفر" dir="rtl" value={form.nameAr} onChange={e => f({ nameAr: e.target.value })} /></FormField>
          </div>
          <FormField label="Description"><Textarea rows={2} placeholder="Describe this document..." value={form.descriptionEn} onChange={e => f({ descriptionEn: e.target.value })} /></FormField>
          <FormField label="Authentication Steps"><Textarea rows={3} placeholder="Steps required to authenticate this document..." value={form.authenticationStepsEn} onChange={e => f({ authenticationStepsEn: e.target.value })} /></FormField>
          <FormField label="Notes"><Textarea rows={2} placeholder="Additional notes..." value={form.notesEn} onChange={e => f({ notesEn: e.target.value })} /></FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Degree Level"><Select value={form.degreeLevel} onChange={e => f({ degreeLevel: e.target.value })}><option value="bachelor">Bachelor</option><option value="master">Master</option><option value="phd">PhD</option><option value="all">All</option></Select></FormField>
            <FormField label="Order"><Input type="number" value={form.order} onChange={e => f({ order: e.target.value })} /></FormField>
            <FormField label="Required"><div className="flex items-center h-10"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isRequired} onChange={e => f({ isRequired: e.target.checked })} className="rounded" /><span className="text-sm">Is Required</span></label></div></FormField>
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-4 border-t mt-2">
          <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">{saving && <Spinner size="sm" />} {editId ? 'Save' : 'Create'}</button>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} title="Delete Document" message="Are you sure?" />
    </div>
  );
}
