'use client';
import { useEffect, useState } from 'react';
import { dashboardApi } from '@/lib/api';
import { TrendingUp, BarChart3, PieChart } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.analytics(period).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [period]);

  if (loading) return <div className="animate-pulse"><div className="h-64 bg-gray-200 rounded-xl" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <select value={period} onChange={e => setPeriod(e.target.value)} className="px-4 py-2 border rounded-lg">
          <option value="month">Bulan Ini</option>
          <option value="year">Tahun Ini</option>
        </select>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <p className="text-sm text-gray-500">Total Pendapatan</p>
          <p className="text-2xl font-bold text-green-600">Rp {(data?.totalRevenue || 0).toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <p className="text-sm text-gray-500">Total Booking</p>
          <p className="text-2xl font-bold">{data?.totalBookings || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Services */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><BarChart3 size={20} /> Layanan Populer</h2>
          <div className="space-y-3">
            {Object.entries(data?.servicePopularity || {}).sort((a: any, b: any) => b[1] - a[1]).slice(0, 5).map(([name, count]: any) => (
              <div key={name} className="flex items-center justify-between">
                <span className="text-sm">{name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-pink-500 rounded-full" style={{ width: `${(count / data.totalBookings) * 100}%` }} />
                  </div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><PieChart size={20} /> Status Booking</h2>
          <div className="space-y-3">
            {Object.entries(data?.statusDistribution || {}).map(([status, count]: any) => {
              const colors: Record<string, string> = {
                pending: 'bg-yellow-500', confirmed: 'bg-blue-500', done: 'bg-green-500',
                cancelled: 'bg-red-500', in_progress: 'bg-purple-500', no_show: 'bg-gray-500',
              };
              return (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{status.replace('_', ' ')}</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${colors[status] || 'bg-gray-400'}`} />
                    <span className="font-medium">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Revenue by Period */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mt-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><TrendingUp size={20} /> Pendapatan</h2>
        <div className="space-y-2">
          {Object.entries(data?.revenueByPeriod || {}).sort().map(([date, amount]: any) => (
            <div key={date} className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{date}</span>
              <span className="font-medium">Rp {Number(amount).toLocaleString('id-ID')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
