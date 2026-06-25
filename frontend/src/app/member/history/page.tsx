'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMemberAuth } from '@/lib/member-store';
import { supabase } from '@/lib/supabase';
import { Calendar, Clock, MapPin, ArrowLeft, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import Link from 'next/link';

interface BookingHistory {
  id: string;
  clientName: string;
  serviceName: string;
  date: string;
  timeStart: string;
  type: string;
  status: string;
  totalPrice: number;
  createdAt: string;
}

export default function MemberHistoryPage() {
  const { user, isLoading, loadUser } = useMemberAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/member/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('clientEmail', user?.email)
        .order('date', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (!user) return null;

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  const statusColor: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700',
    confirmed: 'bg-blue-50 text-blue-700',
    in_progress: 'bg-violet-50 text-violet-700',
    done: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-red-50 text-red-700',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/member/dashboard" className="p-1 hover:bg-gray-100 rounded-lg">
            <ArrowLeft size={18} className="text-gray-600" />
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">Riwayat Booking</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Filters */}
        <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
          {['all', 'pending', 'confirmed', 'done', 'cancelled'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filter === f ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
              }`}>
              {f === 'all' ? 'Semua' : f}
            </button>
          ))}
        </div>

        {/* Booking List */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <p className="text-sm text-gray-400">Tidak ada booking ditemukan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((booking) => (
              <div key={booking.id} className="bg-white rounded-xl border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{booking.serviceName}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[booking.status]}`}>
                    {booking.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {format(new Date(booking.date), 'dd MMM yyyy', { locale: localeID })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {format(new Date(booking.timeStart), 'HH:mm')}
                  </span>
                  {booking.type === 'home_service' && (
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      Home Service
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
                  <span className="text-sm font-semibold text-gray-900">
                    Rp {(booking.totalPrice || 0).toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs text-gray-400">
                    {format(new Date(booking.createdAt), 'dd MMM yyyy', { locale: localeID })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
