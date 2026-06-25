'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Plus, Search, CreditCard, TrendingDown, X, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  notes: string | null;
  receiptUrl: string | null;
}

const CATEGORIES = [
  { value: 'materials', label: 'Bahan & Produk' },
  { value: 'transport', label: 'Transport' },
  { value: 'rent', label: 'Sewa Tempat' },
  { value: 'tools', label: 'Alat' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'salary', label: 'Gaji Staff' },
  { value: 'other', label: 'Lainnya' },
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [form, setForm] = useState({ name: '', amount: 0, category: 'materials', date: new Date().toISOString().split('T')[0], notes: '' });

  useEffect(() => {
    api.get('/api/sync/expenses').then(r => setExpenses(r.data.expenses || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/expenses', form);
      const res = await api.get('/api/sync/expenses');
      setExpenses(res.data.expenses || []);
      setShowForm(false);
      setForm({ name: '', amount: 0, category: 'materials', date: new Date().toISOString().split('T')[0], notes: '' });
    } catch {}
  };

  const filtered = expenses.filter(e => {
    if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory !== 'all' && e.category !== filterCategory) return false;
    return true;
  });

  const totalMonth = expenses.reduce((s, e) => s + Number(e.amount), 0);

  const categoryLabel = (cat: string) => CATEGORIES.find(c => c.value === cat)?.label || cat;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Pengeluaran</h1>
          <p className="text-sm text-gray-500 mt-0.5">Lacak semua pengeluaran bisnis</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
          <Plus size={16} /> Tambah Pengeluaran
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-500 mb-1">Total Pengeluaran</p>
          <p className="text-lg font-semibold text-gray-900">Rp {totalMonth.toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-500 mb-1">Jumlah Transaksi</p>
          <p className="text-lg font-semibold text-gray-900">{expenses.length}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        <button onClick={() => setFilterCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${filterCategory === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          Semua
        </button>
        {CATEGORIES.map(c => (
          <button key={c.value} onClick={() => setFilterCategory(c.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${filterCategory === c.value ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari pengeluaran..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Tambah Pengeluaran</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" placeholder="Beli serum lash extension" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah (Rp)</label>
                <input type="number" value={form.amount} onChange={e => setForm({...form, amount: Number(e.target.value)})} required
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm">
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
                <input type="text" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm" placeholder="Opsional" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Batal</button>
                <button type="submit" className="flex-1 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Expense List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Receipt size={20} className="text-gray-400" />
          </div>
          <p className="text-gray-900 font-medium mb-1">Belum ada pengeluaran</p>
          <p className="text-sm text-gray-500">Catat pengeluaran untuk melacak keuangan bisnis</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(exp => (
            <div key={exp.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:border-gray-200 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center">
                  <TrendingDown size={18} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{exp.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{format(new Date(exp.date), 'dd MMM yyyy', { locale: localeID })}</span>
                    <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{categoryLabel(exp.category)}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-900">-Rp {Number(exp.amount).toLocaleString('id-ID')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
