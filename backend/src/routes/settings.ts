import { FastifyInstance } from 'fastify';

export async function settingsRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    return app.prisma.settings.findUnique({ where: { userId } });
  });

  app.put('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    return app.prisma.settings.upsert({
      where: { userId },
      create: { ...(request.body as any), userId },
      update: request.body as any,
    });
  });

  app.post('/calculate-travel-fee', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { clientLatitude, clientLongitude } = request.body as any;
    const settings = await app.prisma.settings.findUnique({ where: { userId } });
    if (!settings?.latitude || !settings?.longitude) {
      return { fee: settings?.minHomeServiceFee || 25000, distance: 0, note: 'Lokasi bisnis belum diset' };
    }
    const R = 6371;
    const dLat = (clientLatitude - Number(settings.latitude)) * Math.PI / 180;
    const dLon = (clientLongitude - Number(settings.longitude)) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(Number(settings.latitude) * Math.PI / 180) * Math.cos(clientLatitude * Math.PI / 180) * Math.sin(dLon/2)**2;
    const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    if (distance > settings.serviceRadiusKm) {
      return { fee: 0, distance: Math.round(distance * 10) / 10, error: 'Di luar area layanan', maxRadius: settings.serviceRadiusKm };
    }
    const fee = Math.max(settings.minHomeServiceFee, Math.round(distance * settings.travelFeePerKm / 1000) * 1000);
    return { fee, distance: Math.round(distance * 10) / 10, ratePerKm: settings.travelFeePerKm };
  });
}
