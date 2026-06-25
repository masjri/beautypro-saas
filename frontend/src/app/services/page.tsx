'use client';
import { useEffect, useState } from 'react';
import { servicesApi } from '@/lib/api';
import { Plus, Edit2, Trash2, Clock, Home, Building } from 'lucide-react';

const CATEGORIES = [
  { value: 'eyelash', label: '👁️ Eyelash Extension' },
  { value: 'nail_art', label: '💅 Nail Art' },
  { value: 'brow', label: '🎨 Brow' },
  { value: 'lash_lift', label: '✨ Lash Lift' },
  { value: 'pedicure', label: '🦶 Pedicure/Manicure' },
];

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', category: 'eyelash', price: 0, durationMin: 60, description: '', isHomeService: true, isStudio: true });

  useEffect(() => {
    servicesApi.list().then(r => setServices(r.data)).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      const res = await servicesApi.update(editId, form);
      setServices(services.map(s => s.id === editId ? res.data : s));
    } else {
      const res = await servicesApi.create(form);
      setServices([res.data, ...services]);
    }
    setShowForm(false);
    setEditId(null);
    setForm({ name: '', category: 'eyelash', price: 0, durationMin: 60, description: '', isHomeService: true, isStudio: true });
  };

  const handleEdit = (svc: any) => {
    setForm({ name: svc.name, category: svc.category, price: svc.price, durationMin: svc.durationMin, description: svc.description || '', isHomeService: svc.isHomeService, isStudio: svc.isStudio });
    setEditId(svc.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus layanan ini?')) return;
    await servicesApi.delete(id);
    setServices(services.filter(s => s.id !== id));
  };

  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    items: services.filter(s => s.category === cat.value),
  })).filter(g => g.items.length > 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Layanan</h1>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ name: '', category: 'eyelash', price: 0, durationMin: 60, description: '', isHomeService: true, isStudio: true }); }}
          className="bg-pink-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-pink-700">
          <Plus size={18} /> Tambah Layanan
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <h3 className="font-semibold mb-4">{editId ? 'Edit Layanan' : 'Tambah Layanan Baru'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Nama Layanan *</label>
              <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
                placeholder="Classic Lash Extension" className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Kategori</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full mt-1 px-3 py-2 border rounded-lg">
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Harga (Rp) *</label>
              <input type="number" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} required
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Durasi (menit) *</label>
              <input type="number" value={form.durationMin} onChange={e => setForm({...form, durationMin: Number(e.target.value)})} required min={15}
                className="w-full mt-1 px-3 py-2 border rounded-lg" />
            </div>
            <div className="flex items-center gap-4 mt-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isStudio} onChange={e => setForm({...form, isStudio: e.target.checked})} className="rounded" />
                <span className="text-sm">Studio</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isHomeService} onChange={e => setForm({...form, isHomeService: e.target.checked})} className="rounded" />
                <span className="text-sm">Home Service</span>
              </label>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="bg-pink-600 text-white px-6 py-2 rounded-lg">{editId ? 'Update' : 'Simpan'}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-6 py-2 border rounded-lg">Batal</button>
          </div>
        </form>
      )}

      {/* Service List */}
      {loading ? (
        <div className="animate-pulse space-y-3"><div className="h-20 bg-gray-200 rounded-xl" /></div>
      ) : grouped.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-gray-400">
          <p className="text-lg mb-2">Belum ada layanan</p>
          <p className="text-sm">Tambah layanan pertama kamu untuk mulai menerima booking</p>
        </div>
      ) : (
        grouped.map(group => (
          <div key={group.value} className="mb-6">
            <h2 className="text-lg font-semibold mb-3">{group.label}</h2>
            <div className="grid gap-3">
              {group.items.map(svc => (
                <div key={svc.id} className="bg-white rounded-xl shadow-sm border p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{svc.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><Clock size={14} /> {svc.durationMin} menit</span>
                      {svc.isStudio && <span className="flex items-center gap-1"><Building size={14} /> Studio</span>}
                      {svc.isHomeService && <span className="flex items-center gap-1"><Home size={14} /> Home</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-pink-600">Rp {Number(svc.price).toLocaleString('id-ID')}</span>
                    <button onClick={() => handleEdit(svc)} className="p-2 hover:bg-gray-100 rounded-lg"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(svc.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
