'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMemberAuth } from '@/lib/member-store';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Building, Home, Clock, CheckCircle, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  durationMin: number;
  isHomeService: boolean;
  isStudio: boolean;
}

export default function MemberBookingPage() {
  const { user, isLoading, loadUser } = useMemberAuth();
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [bookingType, setBookingType] = useState('studio');
  const [form, setForm] = useState({
    date: '',
    timeStart: '',
    clientAddress: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/member/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('isDeleted', false)
        .order('category');

      if (error) throw error;
      setServices(data || []);
    } catch (err) {
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!user || !selectedService) return;
    setSubmitting(true);

    try {
      const [h, m] = form.timeStart.split(':').map(Number);
      const timeStart = new Date(2000, 0, 1, h, m);
      const timeEnd = new Date(timeStart.getTime() + selectedService.durationMin * 60000);

      let travelFee = 0;
      if (bookingType === 'home_service') {
        travelFee = 25000;
      }

      const bookingData = {
        id: crypto.randomUUID(),
        userId: 1,
        clientName: user.user_metadata?.name || user.email?.split('@')[0] || 'Member',
        clientPhone: user.user_metadata?.phone || '',
        clientEmail: user.email,
        clientAddress: bookingType === 'home_service' ? form.clientAddress : null,
        date: form.date,
        timeStart: timeStart.toISOString(),
        timeEnd: timeEnd.toISOString(),
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        price: selectedService.price,
        travelFee,
        totalPrice: selectedService.price + travelFee,
        type: bookingType,
        notes: form.notes || null,
        status: 'pending',
      };

      const { error } = await supabase.from('bookings').insert(bookingData);
      if (error) throw error;

      setSuccessMsg(`Booking ${selectedService.name} berhasil! Kami akan konfirmasi via WhatsApp.`);
      setSuccess(true);
    } catch (err: any) {
      alert(err.message || 'Gagal membuat booking');
    } finally {
      setSubmitting(false);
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

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-sm w-full">
          <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={28} className="text-emerald-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Booking Berhasil!</h2>
          <p className="text-sm text-gray-500 mb-6">{successMsg}</p>
          <div className="flex flex-col gap-2">
            <Link href="/member/dashboard"
              className="w-full py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800">
              Kembali ke Dashboard
            </Link>
            <button onClick={() => {
              setSuccess(false);
              setStep(1);
              setSelectedService(null);
              setForm({ date: '', timeStart: '', clientAddress: '', notes: '' });
            }} className="w-full py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">
              Booking Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  const categories = [
    { value: 'eyelash', label: '👁️ Eyelash Extension' },
    { value: 'nail_art', label: '💅 Nail Art' },
    { value: 'brow', label: '🎨 Brow' },
    { value: 'lash_lift', label: '✨ Lash Lift' },
    { value: 'pedicure', label: '🦶 Pedicure/Manicure' },
  ];

  const grouped = categories.map(cat => ({
    ...cat,
    items: services.filter(s => s.category === cat.value),
  })).filter(g => g.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/member/dashboard" className="p-1 hover:bg-gray-100 rounded-lg">
            <ArrowLeft size={18} className="text-gray-600" />
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">Booking Baru</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex items-center gap-2 ${step >= s ? 'text-gray-900' : 'text-gray-300'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                step >= s ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-400'
              }`}>{s}</div>
              <span className="text-xs font-medium hidden sm:inline">
                {s === 1 ? 'Layanan' : s === 2 ? 'Jadwal' : 'Konfirmasi'}
              </span>
              {s < 3 && <div className={`w-6 h-px ${step > s ? 'bg-gray-900' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Select Service */}
        {step === 1 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Pilih Layanan</h2>
            {grouped.map((group) => (
              <div key={group.value} className="mb-5">
                <p className="text-xs font-medium text-gray-500 mb-2">{group.label}</p>
                <div className="space-y-2">
                  {group.items.map((svc) => (
                    <button key={svc.id} onClick={() => setSelectedService(svc)}
                      className={`w-full text-left bg-white rounded-xl p-4 border transition-colors ${
                        selectedService?.id === svc.id ? 'border-gray-900' : 'border-gray-100 hover:border-gray-200'
                      }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{svc.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock size={11} /> {svc.durationMin} menit
                            </span>
                            {svc.isStudio && <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Studio</span>}
                            {svc.isHomeService && <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Home</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900">Rp {Number(svc.price).toLocaleString('id-ID')}</span>
                          <ChevronRight size={16} className="text-gray-300" />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={() => selectedService && setStep(2)} disabled={!selectedService}
              className="w-full mt-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed">
              Lanjut
            </button>
          </div>
        )}

        {/* Step 2: Select Date, Time, Type */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Pilih Jadwal & Tipe</h2>
            
            {/* Booking Type */}
            {selectedService?.isStudio && selectedService?.isHomeService && (
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Tipe Booking</label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setBookingType('studio')}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors flex items-center justify-center gap-2 ${
                      bookingType === 'studio' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}>
                    <Building size={16} /> Studio
                  </button>
                  <button type="button" onClick={() => setBookingType('home_service')}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-colors flex items-center justify-center gap-2 ${
                      bookingType === 'home_service' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}>
                    <Home size={16} /> Home Service
                  </button>
                </div>
              </div>
            )}

            {/* Date */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Tanggal *</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" />
            </div>

            {/* Time */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Jam *</label>
              <input type="time" value={form.timeStart} onChange={e => setForm({...form, timeStart: e.target.value})} required
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none" />
            </div>

            {/* Address for home service */}
            {bookingType === 'home_service' && (
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Alamat Lengkap *</label>
                <textarea value={form.clientAddress} onChange={e => setForm({...form, clientAddress: e.target.value})} required
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
                  rows={3} placeholder="Alamat lengkap untuk home service" />
                <p className="text-xs text-gray-400 mt-1">Biaya transport Rp 25.000 (flat)</p>
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Catatan (opsional)</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
                rows={2} placeholder="Alergi, permintaan khusus, dll" />
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setStep(1)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">
                Kembali
              </button>
              <button onClick={() => form.date && form.timeStart && setStep(3)}
                disabled={!form.date || !form.timeStart}
                className="flex-1 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed">
                Lanjut
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Konfirmasi Booking</h2>
            
            <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">
                  {user.user_metadata?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{user.user_metadata?.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Layanan</span>
                  <span className="text-sm font-medium text-gray-900">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Tipe</span>
                  <span className="text-sm text-gray-900">
                    {bookingType === 'studio' ? '🏢 Studio' : '🏠 Home Service'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Tanggal</span>
                  <span className="text-sm text-gray-900">{form.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Jam</span>
                  <span className="text-sm text-gray-900">{form.timeStart}</span>
                </div>
                {bookingType === 'home_service' && form.clientAddress && (
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-500">Alamat</span>
                    <span className="text-sm text-gray-900 text-right max-w-[60%]">{form.clientAddress}</span>
                  </div>
                )}
                {form.notes && (
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-500">Catatan</span>
                    <span className="text-sm text-gray-900 text-right max-w-[60%]">{form.notes}</span>
                  </div>
                )}
              </div>
              
              <div className="border-t border-gray-100 pt-3 space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">{selectedService?.name}</span>
                  <span className="text-sm text-gray-900">Rp {(selectedService?.price || 0).toLocaleString('id-ID')}</span>
                </div>
                {bookingType === 'home_service' && (
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-500">Biaya Transport</span>
                    <span className="text-sm text-gray-900">Rp 25.000</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-100">
                  <span className="text-sm font-semibold text-gray-900">Total</span>
                  <span className="text-sm font-bold text-gray-900">
                    Rp {((selectedService?.price || 0) + (bookingType === 'home_service' ? 25000 : 0)).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setStep(2)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">
                Kembali
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                className="flex-1 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50">
                {submitting ? 'Memesan...' : 'Pesan Sekarang'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
