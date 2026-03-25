import React, { useState, useEffect } from 'react';
import { DollarSign, RefreshCw } from 'lucide-react';
import { currencyAPI } from '../api';
import { FormField, Input, Spinner, PageLoader } from '../components/UI';
import toast from 'react-hot-toast';

export default function CurrencyPage() {
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [egp, setEgp] = useState('');
  const [usd, setUsd] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    currencyAPI.get().then(res => {
      const d = res.data.data;
      setRates(d);
      setEgp(d.egpToRub);
      setUsd(d.usdToRub);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await currencyAPI.update({ egpToRub: Number(egp), usdToRub: Number(usd) });
      setRates(res.data.data);
      toast.success('Rates updated!');
    } catch { toast.error('Error updating rates'); }
    finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="fade-in max-w-xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Currency Exchange Rates</h2>
        <p className="text-sm text-gray-500">Update rates manually — shown in the app to students</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <div className="text-xs text-blue-500 mb-1">Current EGP → RUB</div>
            <div className="text-3xl font-bold text-blue-700">{rates?.egpToRub}</div>
            <div className="text-xs text-blue-400 mt-1">1 EGP = {rates?.egpToRub} RUB</div>
          </div>
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <div className="text-xs text-green-500 mb-1">Current USD → RUB</div>
            <div className="text-3xl font-bold text-green-700">{rates?.usdToRub}</div>
            <div className="text-xs text-green-400 mt-1">1 USD = {rates?.usdToRub} RUB</div>
          </div>
        </div>

        {rates?.updatedAt && (
          <p className="text-xs text-gray-400 text-center mb-5">
            Last updated: {new Date(rates.updatedAt).toLocaleString()}
          </p>
        )}

        <div className="space-y-4 border-t pt-5">
          <FormField label="EGP → RUB Rate">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 w-24 flex-shrink-0">1 EGP =</span>
              <Input type="number" step="0.01" value={egp} onChange={e => setEgp(e.target.value)} />
              <span className="text-sm text-gray-500 flex-shrink-0">RUB</span>
            </div>
          </FormField>
          <FormField label="USD → RUB Rate">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 w-24 flex-shrink-0">1 USD =</span>
              <Input type="number" step="0.01" value={usd} onChange={e => setUsd(e.target.value)} />
              <span className="text-sm text-gray-500 flex-shrink-0">RUB</span>
            </div>
          </FormField>
        </div>

        <button onClick={handleSave} disabled={saving} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors mt-4">
          {saving ? <Spinner size="sm" /> : <RefreshCw size={15} />} Update Rates
        </button>
      </div>

      {/* Calculator Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mt-5">
        <h3 className="font-semibold text-gray-900 mb-3">Calculator Preview</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[100, 500, 1000, 5000].map(amount => (
            <div key={amount} className="flex justify-between p-2.5 bg-gray-50 rounded-lg">
              <span className="text-gray-600">{amount} EGP</span>
              <span className="font-semibold text-gray-900">{(amount * Number(egp)).toFixed(0)} ₽</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
