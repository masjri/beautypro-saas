import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const passwordHash = await bcrypt.hash('demo123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'demo@beautypro.id',
      passwordHash,
      name: 'Sari Lashes',
      businessName: 'Lashes by Sari',
      phone: '081234567890',
      role: 'owner',
      referralCode: 'BP-SARILA-ABCD',
    },
  });
  console.log(`✅ User created: ${user.email}`);

  // Create settings
  await prisma.settings.create({
    data: {
      userId: user.id,
      businessName: 'Lashes by Sari',
      bookingSlug: 'lashes-by-sari',
      portfolioSlug: 'lashes-by-sari-portfolio',
      bio: 'Lash artist profesional dengan pengalaman 5+ tahun. Specializing in Classic & Volume Lash Extension.',
      yearsExperience: '5+',
      clientsCount: '500+',
      rating: '4.9',
      instagram: '@lashesbysari',
      tiktok: '@lashesbysari',
      whatsapp: '081234567890',
      address: 'Jl. Kemang Raya No. 10, Jakarta Selatan',
      latitude: -6.2615,
      longitude: 106.8106,
      serviceRadiusKm: 15,
      travelFeePerKm: 3000,
      minHomeServiceFee: 25000,
      acceptHomeService: true,
      acceptStudio: true,
      bankName: 'BCA',
      bankAccountNumber: '1234567890',
      bankAccountName: 'Sari Lashes',
      bufferMinutes: 30,
      depositPercentage: 30,
    },
  });
  console.log('✅ Settings created');

  // Create subscription
  const trialExpiry = new Date();
  trialExpiry.setDate(trialExpiry.getDate() + 14);
  await prisma.subscription.create({
    data: { userId: user.id, plan: 'pro', isTrialActive: true, trialExpiresAt: trialExpiry },
  });
  console.log('✅ Subscription created (14-day Pro trial)');

  // Create services
  const services = [
    { id: 'svc-1', name: 'Classic Lash Extension', category: 'eyelash', price: 350000, durationMin: 90, isHomeService: true, isStudio: true },
    { id: 'svc-2', name: 'Volume Lash Extension', category: 'eyelash', price: 450000, durationMin: 120, isHomeService: true, isStudio: true },
    { id: 'svc-3', name: 'Hybrid Lash Extension', category: 'eyelash', price: 400000, durationMin: 105, isHomeService: true, isStudio: true },
    { id: 'svc-4', name: 'Lash Lift & Tint', category: 'lash_lift', price: 250000, durationMin: 60, isHomeService: true, isStudio: true },
    { id: 'svc-5', name: 'Gel Polish (Kuku)', category: 'nail_art', price: 150000, durationMin: 60, isHomeService: true, isStudio: true },
    { id: 'svc-6', name: 'Nail Art Design', category: 'nail_art', price: 200000, durationMin: 90, isHomeService: false, isStudio: true },
    { id: 'svc-7', name: 'Nail Extension', category: 'nail_art', price: 300000, durationMin: 120, isHomeService: false, isStudio: true },
    { id: 'svc-8', name: 'Brow Lamination', category: 'brow', price: 200000, durationMin: 45, isHomeService: true, isStudio: true },
    { id: 'svc-9', name: 'Lash Removal', category: 'eyelash', price: 100000, durationMin: 30, isHomeService: true, isStudio: true },
  ];

  for (const svc of services) {
    await prisma.service.create({ data: { ...svc, userId: user.id } });
  }
  console.log(`✅ ${services.length} services created`);

  // Create demo bookings
  const today = new Date();
  const bookings = [
    { id: 'bk-1', clientName: 'Rina Wijaya', clientPhone: '0811111111', date: today, timeStart: '09:00', serviceName: 'Classic Lash Extension', price: 350000, type: 'studio', status: 'confirmed' },
    { id: 'bk-2', clientName: 'Dewi Sari', clientPhone: '0822222222', date: today, timeStart: '11:00', serviceName: 'Volume Lash Extension', price: 450000, type: 'home_service', travelFee: 30000, status: 'pending' },
    { id: 'bk-3', clientName: 'Maya Putri', clientPhone: '0833333333', date: today, timeStart: '14:00', serviceName: 'Gel Polish (Kuku)', price: 150000, type: 'studio', status: 'confirmed' },
  ];

  for (const bk of bookings) {
    const [h, m] = bk.timeStart.split(':').map(Number);
    await prisma.booking.create({
      data: {
        id: bk.id, userId: user.id, clientName: bk.clientName, clientPhone: bk.clientPhone,
        date: new Date(bk.date.getFullYear(), bk.date.getMonth(), bk.date.getDate()),
        timeStart: new Date(2000, 0, 1, h, m),
        serviceName: bk.serviceName, price: bk.price, totalPrice: bk.price + (bk.travelFee || 0),
        travelFee: bk.travelFee || 0, type: bk.type as any, status: bk.status as any,
      },
    });
  }
  console.log(`✅ ${bookings.length} demo bookings created`);

  // Create demo clients
  const clients = [
    { id: 'cl-1', name: 'Rina Wijaya', phone: '0811111111', totalVisits: 8, totalSpent: 2800000 },
    { id: 'cl-2', name: 'Dewi Sari', phone: '0822222222', totalVisits: 3, totalSpent: 1350000 },
    { id: 'cl-3', name: 'Maya Putri', phone: '0833333333', totalVisits: 12, totalSpent: 1800000 },
  ];
  for (const cl of clients) {
    await prisma.client.create({ data: { ...cl, userId: user.id, lastVisit: new Date() } });
  }
  console.log(`✅ ${clients.length} demo clients created`);

  // Create portfolio
  await prisma.portfolio.create({
    data: {
      userId: user.id,
      slug: 'lashes-by-sari-portfolio',
      description: 'Hasil kerja Lashes by Sari — Classic, Volume, dan Hybrid Lash Extension.',
    },
  });
  console.log('✅ Portfolio created');

  console.log('\n🎉 Seed complete!');
  console.log('📧 Login: demo@beautypro.id / demo123');
  console.log('🔗 Booking page: /book/lashes-by-sari');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
