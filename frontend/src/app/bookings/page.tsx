'use client';
import { useEffect, useState } from 'react';
import { bookingsApi, servicesApi } from '@/lib/api';
import { Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [form, setForm] = useState({ clientName: '', clientPhone: '', date: '', timeStart: '', serviceId: '', type: 'studio' as string, notes: '' });

  useEffect(() => {
    bookingsApi.list().then(r => setBookings(r.data)).finally(() => setLoading(false));
    servicesApi.list().then(r => setServices(r.data));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const svc = services.find(s => s.id === form.serviceId);
    const data = { ...form, price: svc?.price || 0, serviceName: svc?.name || '' };
    const res = await bookingsApi.create(data);
    setBookings([res.data, ...bookings]);
    setShowForm(false);
    setForm({ clientName: '', clientPhone: '', date: '', timeStart: '', serviceId: '', type: 'studio', notes: '' });
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  const statusColor: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700', confirmed: 'bg-blue-50 text-blue-700',
    in_progress: 'bg-violet-50 text-violet-700', done: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-red-50 text-red-700', no_show: 'bg-gray-50 text-gray-600',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Booking</h1>
          <p className="text-sm text-gray-500 mt-0.5">Kelola semua jadwal booking</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
          <Plus size={16} /> Booking Baru
        </button>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Booking Baru</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Klien *</label>
                  <input type="text" value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">No. WhatsApp</label>
                  <input type="text" value={form.clientPhone} onChange={e => setForm({...form, clientPhone: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Layanan</label>
                <select value={form.serviceId} onChange={e => setForm({...form, serviceId: e.target.value})}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm">
                  <option value="">Pilih layanan</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.name} - Rp {Number(s.price).toLocaleString('id-ID')}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal *</label>
                  <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Jam *</label>
                  <input type="time" value={form.timeStart} onChange={e => setForm({...form, timeStart: e.target.value})} required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipe</label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setForm({...form, type: 'studio'})}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${form.type === 'studio' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    Studio
                  </button>
                  <button type="button" onClick={() => setForm({...form, type: 'home_service'})}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${form.type === 'home_service' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    Home Service
                  </button>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Batal</button>
                <button type="submit" className="flex-1 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
        {['all', 'pending', 'confirmed', 'in_progress', 'done', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${filter === f ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'}`}>
            {f === 'all' ? 'Semua' : f}
          </button>
        ))}
      </div>

      {/* Booking List */}
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <p className="text-gray-900 font-medium mb-1">Belum ada booking</p>
          <p className="text-sm text-gray-500">Buat booking pertama untuk memulai</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(b => (
            <div key={b.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:border-gray-200 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">
                  {b.clientName?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900">{b.clientName}</p>
                    {b.type === 'home_service' && <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Home</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {b.serviceName || '-'} · {format(new Date(b.date), 'dd MMM', { locale: localeID })} · {format(new Date(b.timeStart), 'HH:mm')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-900">Rp {(Number(b.totalPrice) || 0).toLocaleString('id-ID')}</span>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${statusColor[b.status] || ''}`}>{b.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
