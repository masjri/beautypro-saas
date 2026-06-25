'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMemberAuth } from '@/lib/member-store';
import { supabase } from '@/lib/supabase';
import { Calendar, Clock, MapPin, Star, LogOut, Repeat } from 'lucide-react';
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

interface MemberProfile {
  id: string;
  name: string;
  email: string;
  totalVisits: number;
  totalSpent: number;
  tier: string;
  points: number;
}

export default function MemberDashboardPage() {
  const { user, isLoading, signOut, loadUser } = useMemberAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingHistory[]>([]);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);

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
      fetchProfile();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('clientEmail', user?.email)
        .order('date', { ascending: false })
        .limit(20);

      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('email', user?.email)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) {
        setProfile(data);
      } else {
        // Create member profile if not exists
        const { data: newMember, error: insertError } = await supabase
          .from('members')
          .insert({
            email: user?.email,
            name: user?.user_metadata?.name || user?.email?.split('@')[0],
            supabaseUserId: user?.id,
            totalVisits: 0,
            totalSpent: 0,
            tier: 'bronze',
            points: 0,
          })
          .select()
          .single();

        if (insertError) throw insertError;
        setProfile(newMember);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/member/login');
  };

  const handleRebook = (booking: BookingHistory) => {
    // Navigate to booking page with pre-filled service
    router.push(`/book/lashes-by-sari?service=${booking.serviceName}`);
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (!user) return null;

  const statusColor: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700',
    confirmed: 'bg-blue-50 text-blue-700',
    in_progress: 'bg-violet-50 text-violet-700',
    done: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-red-50 text-red-700',
  };

  const tierColor: Record<string, string> = {
    bronze: 'bg-amber-100 text-amber-800',
    silver: 'bg-gray-100 text-gray-800',
    gold: 'bg-yellow-100 text-yellow-800',
    platinum: 'bg-purple-100 text-purple-800',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">Member Area</h1>
          <button onClick={handleSignOut} className="p-2 hover:bg-gray-100 rounded-lg">
            <LogOut size={18} className="text-gray-400" />
          </button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gray-900 flex items-center justify-center text-white text-xl font-bold">
              {profile?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{profile?.name || 'Member'}</h2>
              <p className="text-sm text-gray-500">{user.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tierColor[profile?.tier || 'bronze']}`}>
                  {profile?.tier?.toUpperCase() || 'BRONZE'}
                </span>
                <span className="text-xs text-gray-400">{profile?.points || 0} poin</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500">Total Kunjungan</p>
              <p className="text-lg font-bold text-gray-900">{profile?.totalVisits || 0}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Belanja</p>
              <p className="text-lg font-bold text-gray-900">Rp {(profile?.totalSpent || 0).toLocaleString('id-ID')}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/book/lashes-by-sari"
            className="bg-gray-900 text-white rounded-xl p-4 text-center hover:bg-gray-800 transition-colors">
            <Calendar size={20} className="mx-auto mb-2" />
            <span className="text-sm font-medium">Booking Baru</span>
          </Link>
          <Link href="/member/history"
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-gray-300 transition-colors">
            <Clock size={20} className="mx-auto mb-2 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Riwayat</span>
          </Link>
        </div>

        {/* Recent Bookings */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Booking Terakhir</h3>
          {bookings.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
              <p className="text-sm text-gray-400">Belum ada booking</p>
              <Link href="/book/lashes-by-sari" className="text-sm text-gray-900 font-medium underline underline-offset-4 mt-2 inline-block">
                Booking sekarang
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {bookings.slice(0, 5).map((booking) => (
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
                    {booking.status === 'done' && (
                      <button onClick={() => handleRebook(booking)}
                        className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 transition-colors">
                        <Repeat size={12} />
                        Booking Lagi
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tier Info */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Membership Tier</h3>
          <div className="space-y-2">
            {['bronze', 'silver', 'gold', 'platinum'].map((tier) => {
              const isCurrentTier = profile?.tier === tier;
              const thresholds: Record<string, number> = { bronze: 0, silver: 500000, gold: 2000000, platinum: 5000000 };
              return (
                <div key={tier} className={`flex items-center justify-between p-2 rounded-lg ${isCurrentTier ? 'bg-gray-50' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${tierColor[tier].replace('text-', 'bg-').replace('100', '500')}`} />
                    <span className={`text-sm ${isCurrentTier ? 'font-semibold' : 'text-gray-600'}`}>
                      {tier.charAt(0).toUpperCase() + tier.slice(1)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {thresholds[tier] > 0 ? `Rp ${thresholds[tier].toLocaleString('id-ID')}+` : 'Default'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
