import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FileText, CheckCircle, XCircle } from 'lucide-react';
import { applicationsAPI } from '../api';
import { PageLoader, Spinner, Select, FormField } from '../components/UI';
import toast from 'react-hot-toast';

const STATUS_STYLE = {
  submitted: 'bg-blue-100 text-blue-700 border-blue-200',
  under_review: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  conditionally_accepted: 'bg-purple-100 text-purple-700 border-purple-200',
  complete: 'bg-green-100 text-green-700 border-green-200',
  rejected: 'bg-red-100 text-red-600 border-red-200',
};

const TIMELINE_STEPS = ['submitted', 'under_review', 'conditionally_accepted', 'complete'];

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    const res = await applicationsAPI.getOne(id).catch(() => null);
    if (res?.data?.data) { setApp(res.data.data); setNewStatus(res.data.data.status); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const handleUpdateStatus = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await applicationsAPI.updateStatus(id, { status: newStatus, note: statusNote });
      toast.success('Status updated! Student notified.');
      setStatusNote('');
      load();
    } catch { toast.error('Error updating status'); }
    finally { setUpdating(false); }
  };

  if (loading) return <PageLoader />;
  if (!app) return <div className="text-center py-20 text-gray-500">Application not found</div>;

  const currentStepIdx = TIMELINE_STEPS.indexOf(app.status);

  return (
    <div className="fade-in max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/applications" className="text-gray-400 hover:text-gray-600"><ArrowLeft size={20} /></Link>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{app.fullName}</h2>
          <p className="text-sm text-gray-500">Application #{app._id?.slice(-8)}</p>
        </div>
        <span className={`ml-auto px-3 py-1 rounded-full text-sm font-medium border ${STATUS_STYLE[app.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
          {app.status?.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          {/* Student Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Student Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Full Name', app.fullName],
                ['Nationality', app.nationality],
                ['Email', app.email],
                ['Phone', app.phone],
                ['Degree Level', app.degreeLevel],
                ['Submitted', new Date(app.createdAt).toLocaleDateString()],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-xs text-gray-500 mb-0.5">{label}</div>
                  <div className="font-medium text-gray-900">{value || '—'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* University */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">University & Specialization</h3>
            <div className="text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">University</span>
                <span className="font-medium text-gray-900">{app.university?.name?.en || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Specialization</span>
                <span className="font-medium text-gray-900">{app.specialization?.name?.en || '—'}</span>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Uploaded Documents</h3>
            {app.uploadedDocuments?.length > 0 ? (
              <div className="space-y-3">
                {app.uploadedDocuments.map((doc) => (
                  <div key={doc._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <FileText size={18} className="text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{doc.name}</div>
                      <div className="text-xs text-gray-400">{new Date(doc.uploadedAt).toLocaleDateString()}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a href={doc.fileUrl} target="_blank" rel="noreferrer"
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                        <ExternalLink size={14} />
                      </a>
                      <button onClick={() => applicationsAPI.updateDocStatus(id, doc._id, { status: 'approved' }).then(load)}
                        className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="Approve">
                        <CheckCircle size={14} />
                      </button>
                      <button onClick={() => applicationsAPI.updateDocStatus(id, doc._id, { status: 'rejected' }).then(load)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="Reject">
                        <XCircle size={14} />
                      </button>
                    </div>
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium flex-shrink-0 ${
                      doc.status === 'approved' ? 'bg-green-100 text-green-700'
                      : doc.status === 'rejected' ? 'bg-red-100 text-red-600'
                      : 'bg-gray-100 text-gray-500'
                    }`}>{doc.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No documents uploaded yet</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Status Update */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Update Status</h3>
            <FormField label="New Status">
              <Select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="conditionally_accepted">Conditionally Accepted</option>
                <option value="complete">Complete</option>
                <option value="rejected">Rejected</option>
              </Select>
            </FormField>
            <FormField label="Note (optional)">
              <textarea rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Add a note..." value={statusNote} onChange={e => setStatusNote(e.target.value)} />
            </FormField>
            <button onClick={handleUpdateStatus} disabled={updating || newStatus === app.status}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors">
              {updating && <Spinner size="sm" />} Update & Notify Student
            </button>
          </div>

          {/* Timeline */}
          {app.status !== 'rejected' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Progress</h3>
              <div className="space-y-3">
                {TIMELINE_STEPS.map((step, i) => (
                  <div key={step} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
                      i <= currentStepIdx ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'
                    }`}>{i + 1}</div>
                    <span className={`text-sm capitalize ${i <= currentStepIdx ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                      {step.replace(/_/g, ' ')}
                    </span>
                    {i === currentStepIdx && <span className="ml-auto text-xs text-blue-600 font-medium">Current</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Status History</h3>
            <div className="space-y-3">
              {[...(app.statusHistory || [])].reverse().map((h, i) => (
                <div key={i} className="text-sm">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLE[h.status] || 'bg-gray-100 text-gray-600 border-gray-100'} border`}>
                      {h.status?.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(h.updatedAt).toLocaleDateString()}</span>
                  </div>
                  {h.note && <p className="text-xs text-gray-500 mt-1 pl-1">{h.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
