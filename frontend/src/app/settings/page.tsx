'use client';
import { useEffect, useState } from 'react';
import { settingsApi } from '@/lib/api';
import { Save, MapPin } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.get().then(r => setSettings(r.data || {})).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.update(settings);
      alert('Pengaturan tersimpan!');
    } catch { alert('Gagal menyimpan'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="animate-pulse"><div className="h-64 bg-gray-200 rounded-xl" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengaturan</h1>
      <div className="space-y-6">
        {/* Business Info */}
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Informasi Bisnis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Nama Bisnis</label>
              <input type="text" value={settings.businessName || ''} onChange={e => setSettings({...settings, businessName: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">No. WhatsApp</label>
              <input type="text" value={settings.whatsapp || ''} onChange={e => setSettings({...settings, whatsapp: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" placeholder="08xxxxxxxxxx" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Instagram</label>
              <input type="text" value={settings.instagram || ''} onChange={e => setSettings({...settings, instagram: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" placeholder="@username" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">TikTok</label>
              <input type="text" value={settings.tiktok || ''} onChange={e => setSettings({...settings, tiktok: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" placeholder="@username" />
            </div>
          </div>
        </section>

        {/* Home Service Config */}
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">🏠 Konfigurasi Home Service</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Alamat Bisnis</label>
              <textarea value={settings.address || ''} onChange={e => setSettings({...settings, address: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" rows={2} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Radius Layanan (km)</label>
              <input type="number" value={settings.serviceRadiusKm || 10} onChange={e => setSettings({...settings, serviceRadiusKm: Number(e.target.value)})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Biaya Transport per km (Rp)</label>
              <input type="number" value={settings.travelFeePerKm || 3000} onChange={e => setSettings({...settings, travelFeePerKm: Number(e.target.value)})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Minimum Biaya Home Service (Rp)</label>
              <input type="number" value={settings.minHomeServiceFee || 25000} onChange={e => setSettings({...settings, minHomeServiceFee: Number(e.target.value)})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
          </div>
          <div className="flex gap-4 mt-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={settings.acceptHomeService ?? true} onChange={e => setSettings({...settings, acceptHomeService: e.target.checked})} className="rounded" />
              <span className="text-sm">Terima Home Service</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={settings.acceptStudio ?? true} onChange={e => setSettings({...settings, acceptStudio: e.target.checked})} className="rounded" />
              <span className="text-sm">Terima Studio</span>
            </label>
          </div>
        </section>

        {/* Payment */}
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">💳 Informasi Pembayaran</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Bank</label>
              <input type="text" value={settings.bankName || ''} onChange={e => setSettings({...settings, bankName: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" placeholder="BCA" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">No. Rekening</label>
              <input type="text" value={settings.bankAccountNumber || ''} onChange={e => setSettings({...settings, bankAccountNumber: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Atas Nama</label>
              <input type="text" value={settings.bankAccountName || ''} onChange={e => setSettings({...settings, bankAccountName: e.target.value})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
          </div>
        </section>

        {/* Buffer Time */}
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">⏰ Pengaturan Jadwal</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Jeda Antar Klien (menit)</label>
              <input type="number" value={settings.bufferMinutes || 30} onChange={e => setSettings({...settings, bufferMinutes: Number(e.target.value)})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
              <p className="text-xs text-gray-500 mt-1">Waktu bersihkan alat & persiapan antar klien</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Deposit (%)</label>
              <input type="number" value={settings.depositPercentage || 30} onChange={e => setSettings({...settings, depositPercentage: Number(e.target.value)})}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
          </div>
        </section>

        <button onClick={handleSave} disabled={saving}
          className="bg-pink-600 text-white px-8 py-3 rounded-lg flex items-center gap-2 hover:bg-pink-700 disabled:opacity-50">
          <Save size={18} /> {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </div>
  );
}
