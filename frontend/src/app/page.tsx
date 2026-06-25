'use client';
import { useEffect, useState } from 'react';
import { dashboardApi, bookingsApi } from '@/lib/api';
import { Calendar, Users, TrendingUp, Clock, Home, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

interface Stats {
  monthBookings: number;
  monthRevenue: number;
  totalClients: number;
  todayBookings: number;
  pendingBookings: number;
  homeServiceRatio: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [todayBookings, setTodayBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.stats().then(r => setStats(r.data)),
      bookingsApi.today().then(r => setTodayBookings(r.data)),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-32 bg-gray-100 rounded-lg animate-pulse" />
      <div className="grid grid-cols-3 gap-3">
        {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    </div>
  );

  const statCards = [
    { label: 'Hari Ini', value: stats?.todayBookings || 0, icon: Calendar },
    { label: 'Bulan Ini', value: stats?.monthBookings || 0, icon: Clock },
    { label: 'Pendapatan', value: `Rp ${(stats?.monthRevenue || 0).toLocaleString('id-ID')}`, icon: TrendingUp },
    { label: 'Klien', value: stats?.totalClients || 0, icon: Users },
    { label: 'Pending', value: stats?.pendingBookings || 0, icon: AlertCircle },
    { label: 'Home Service', value: `${stats?.homeServiceRatio || 0}%`, icon: Home },
  ];

  const statusColor: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700',
    confirmed: 'bg-blue-50 text-blue-700',
    in_progress: 'bg-violet-50 text-violet-700',
    done: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-red-50 text-red-700',
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">{format(new Date(), 'EEEE, d MMMM yyyy', { locale: localeID })}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-gray-500 font-medium">{card.label}</p>
                <Icon size={16} className="text-gray-400" />
              </div>
              <p className="text-xl font-semibold text-gray-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Today's Bookings */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Jadwal Hari Ini</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {todayBookings.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-gray-400">Tidak ada booking hari ini</p>
            </div>
          ) : (
            todayBookings.map((b: any) => (
              <div key={b.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">
                    {b.clientName?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{b.clientName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {b.serviceName} · {format(new Date(b.timeStart), 'HH:mm')}
                      {b.type === 'home_service' && <span className="ml-1.5 text-gray-400">· 🏠</span>}
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${statusColor[b.status] || ''}`}>
                  {b.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
