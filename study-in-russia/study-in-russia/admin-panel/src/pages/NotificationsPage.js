import React, { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { notificationsAPI } from '../api';
import { FormField, Input, Textarea, Spinner } from '../components/UI';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const [form, setForm] = useState({ titleEn: '', bodyEn: '', userId: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!form.titleEn || !form.bodyEn) return toast.error('Title and message are required');
    setSending(true);
    try {
      const res = await notificationsAPI.send({ titleEn: form.titleEn, titleAr: form.titleEn, bodyEn: form.bodyEn, bodyAr: form.bodyEn, userId: form.userId || undefined, type: 'announcement' });
      toast.success(res.data.message || 'Notification sent!');
      setSent(true); setForm({ titleEn: '', bodyEn: '', userId: '' });
      setTimeout(() => setSent(false), 3000);
    } catch (err) { toast.error(err.response?.data?.message || 'Error sending notification'); }
    finally { setSending(false); }
  };

  const f = v => setForm(p => ({ ...p, ...v }));

  return (
    <div className="fade-in max-w-xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Push Notifications</h2>
        <p className="text-sm text-gray-500">Send announcements to all users or a specific student</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
        <FormField label="Notification Title" required>
          <Input placeholder="e.g. Important Update" value={form.titleEn} onChange={e => f({ titleEn: e.target.value })} />
        </FormField>
        <FormField label="Message" required>
          <Textarea rows={4} placeholder="Write your notification message..." value={form.bodyEn} onChange={e => f({ bodyEn: e.target.value })} />
        </FormField>
        <FormField label="Send to specific user (optional)">
          <Input placeholder="User ID — leave blank to send to all users" value={form.userId} onChange={e => f({ userId: e.target.value })} />
        </FormField>

        <div className="bg-yellow-50 rounded-xl p-4 text-sm text-yellow-800">
          <strong>⚠️ Note:</strong> Firebase FCM must be configured to send push notifications. Messages will be auto-translated to each user's preferred language.
        </div>

        <button onClick={handleSend} disabled={sending || sent} className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${sent ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'} disabled:opacity-50`}>
          {sending ? <Spinner size="sm" /> : <Send size={15} />}
          {sent ? '✓ Sent Successfully!' : sending ? 'Sending...' : form.userId ? 'Send to User' : 'Send to All Users'}
        </button>
      </div>
    </div>
  );
}
