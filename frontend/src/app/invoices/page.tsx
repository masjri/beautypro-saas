'use client';
import { useEffect, useState } from 'react';
import { invoicesApi } from '@/lib/api';
import { Plus, FileText, Download } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoicesApi.list().then(r => setInvoices(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? invoices : invoices.filter(i => i.status === filter);
  const statusColor: Record<string, string> = {
    unpaid: 'bg-red-100 text-red-800', partial: 'bg-yellow-100 text-yellow-800', paid: 'bg-green-100 text-green-800',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Invoice</h1>
      </div>
      <div className="flex gap-2 mb-4">
        {['all', 'unpaid', 'partial', 'paid'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm ${filter === f ? 'bg-pink-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {f === 'all' ? 'Semua' : f}
          </button>
        ))}
      </div>
      <div className="bg-white rounded-xl shadow-sm border divide-y">
        {loading ? <p className="p-8 text-center text-gray-400">Memuat...</p> :
          filtered.length === 0 ? <p className="p-8 text-center text-gray-400">Belum ada invoice</p> :
            filtered.map(inv => (
              <div key={inv.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div>
                  <p className="font-medium">{inv.clientName}</p>
                  <p className="text-sm text-gray-500">{format(new Date(inv.createdAt), 'dd MMM yyyy', { locale: localeID })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">Rp {Number(inv.total).toLocaleString('id-ID')}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor[inv.status]}`}>{inv.status}</span>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
