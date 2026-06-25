'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicApi } from '@/lib/api';
import { MapPin, Clock, CheckCircle, Home, Building } from 'lucide-react';

export default function PublicBookingPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [bookingType, setBookingType] = useState('studio');
  const [form, setForm] = useState({ clientName: '', clientPhone: '', clientAddress: '', date: '', timeStart: '', notes: '' });
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    publicApi.getBookingPage(slug).then(r => setData(r.data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, [slug]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await publicApi.submitBooking(slug, {
        ...form, serviceId: selectedService?.id, serviceName: selectedService?.name, type: bookingType,
      });
      setSuccess(true);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal membuat booking');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600" /></div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center text-gray-500">Halaman tidak ditemukan</div>;

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center max-w-md">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Booking Berhasil! 🎉</h2>
          <p className="text-gray-500 mb-6">Kami akan menghubungi Anda via WhatsApp untuk konfirmasi.</p>
          <button onClick={() => { setSuccess(false); setStep(1); setSelectedService(null); }}
            className="bg-pink-600 text-white px-6 py-2 rounded-lg">Booking Lagi</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-6 text-center">
          <h1 className="text-2xl font-bold text-pink-600">{data.business}</h1>
          <p className="text-gray-500 text-sm mt-1">Booking sekarang dan cantik sempurna ✨</p>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className={`flex items-center gap-2 ${step >= s ? 'text-pink-600' : 'text-gray-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s ? 'bg-pink-600 text-white' : 'bg-gray-200'}`}>{s}</div>
              <span className="text-sm hidden sm:inline">{s === 1 ? 'Layanan' : s === 2 ? 'Jadwal' : 'Data'}</span>
              {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-pink-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Select Service */}
        {step === 1 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold mb-4">Pilih Layanan</h2>
            {data.services.map((svc: any) => (
              <button key={svc.id} onClick={() => { setSelectedService(svc); setStep(2); }}
                className={`w-full text-left bg-white rounded-xl p-4 border-2 transition ${selectedService?.id === svc.id ? 'border-pink-500' : 'border-transparent hover:border-pink-200'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{svc.name}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Clock size={14} /> {svc.durationMin} menit</p>
                    <div className="flex gap-2 mt-2">
                      {svc.isStudio && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Studio</span>}
                      {svc.isHomeService && <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Home Service</span>}
                    </div>
                  </div>
                  <p className="font-bold text-pink-600">Rp {Number(svc.price).toLocaleString('id-ID')}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Select Date & Time */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4">Pilih Jadwal</h2>
            {data.settings.acceptHomeService && data.settings.acceptStudio && (
              <div className="flex gap-2">
                <button onClick={() => setBookingType('studio')}
                  className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 ${bookingType === 'studio' ? 'border-pink-500 bg-pink-50' : 'border-gray-200'}`}>
                  <Building size={18} /> Studio
                </button>
                <button onClick={() => setBookingType('home_service')}
                  className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 ${bookingType === 'home_service' ? 'border-pink-500 bg-pink-50' : 'border-gray-200'}`}>
                  <Home size={18} /> Home Service
                </button>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700">Tanggal</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required min={new Date().toISOString().split('T')[0]}
                className="w-full mt-1 px-4 py-3 border rounded-xl" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Jam</label>
              <input type="time" value={form.timeStart} onChange={e => setForm({...form, timeStart: e.target.value})} required
                className="w-full mt-1 px-4 py-3 border rounded-xl" />
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setStep(1)} className="flex-1 py-3 border rounded-xl">Kembali</button>
              <button onClick={() => setStep(3)} disabled={!form.date || !form.timeStart}
                className="flex-1 py-3 bg-pink-600 text-white rounded-xl disabled:opacity-50">Lanjut</button>
            </div>
          </div>
        )}

        {/* Step 3: Client Info */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4">Data Diri</h2>
            <div>
              <label className="text-sm font-medium text-gray-700">Nama *</label>
              <input type="text" value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} required
                className="w-full mt-1 px-4 py-3 border rounded-xl" placeholder="Nama lengkap" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">No. WhatsApp *</label>
              <input type="tel" value={form.clientPhone} onChange={e => setForm({...form, clientPhone: e.target.value})} required
                className="w-full mt-1 px-4 py-3 border rounded-xl" placeholder="08xxxxxxxxxx" />
            </div>
            {bookingType === 'home_service' && (
              <div>
                <label className="text-sm font-medium text-gray-700">Alamat *</label>
                <textarea value={form.clientAddress} onChange={e => setForm({...form, clientAddress: e.target.value})} required
                  className="w-full mt-1 px-4 py-3 border rounded-xl" rows={3} placeholder="Alamat lengkap untuk home service" />
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><MapPin size={12} /> Biaya transport dihitung berdasarkan jarak</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700">Catatan</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                className="w-full mt-1 px-4 py-3 border rounded-xl" rows={2} placeholder="Permintaan khusus, alergi, dll" />
            </div>

            {/* Summary */}
            <div className="bg-pink-50 rounded-xl p-4 mt-4">
              <p className="font-medium text-pink-800">Ringkasan Booking</p>
              <p className="text-sm text-pink-700 mt-1">{selectedService?.name}</p>
              <p className="text-sm text-pink-700">{form.date} • {form.timeStart}</p>
              <p className="text-lg font-bold text-pink-800 mt-2">Rp {Number(selectedService?.price || 0).toLocaleString('id-ID')}</p>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={() => setStep(2)} className="flex-1 py-3 border rounded-xl">Kembali</button>
              <button onClick={handleSubmit} disabled={submitting || !form.clientName || !form.clientPhone}
                className="flex-1 py-3 bg-pink-600 text-white rounded-xl disabled:opacity-50">
                {submitting ? 'Memesan...' : 'Pesan Sekarang'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
