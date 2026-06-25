'use client';
import { useEffect, useState } from 'react';
import { clientsApi } from '@/lib/api';
import { Search, Phone, MapPin, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientsApi.list(search || undefined).then(r => setClients(r.data)).finally(() => setLoading(false));
  }, [search]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Klien</h1>
      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama atau nomor HP..."
          className="w-full pl-10 pr-4 py-2.5 border rounded-lg" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border divide-y">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Memuat...</div>
        ) : clients.length === 0 ? (
          <div className="p-8 text-center text-gray-400">Belum ada klien</div>
        ) : clients.map(c => (
          <div key={c.id} className="p-4 hover:bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{c.name}</p>
                <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                  {c.phone && <span className="flex items-center gap-1"><Phone size={14} /> {c.phone}</span>}
                  {c.address && <span className="flex items-center gap-1"><MapPin size={14} /> {c.address?.slice(0, 30)}</span>}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{c.totalVisits}x kunjungan</p>
                <p className="text-sm text-gray-500">Rp {(Number(c.totalSpent) || 0).toLocaleString('id-ID')}</p>
                {c.lastVisit && <p className="text-xs text-gray-400 mt-1">Terakhir: {format(new Date(c.lastVisit), 'dd MMM yyyy', { locale: localeID })}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
