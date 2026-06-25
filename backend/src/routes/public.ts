import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

const publicBookingSchema = z.object({
  clientName: z.string().min(1),
  clientPhone: z.string().min(8),
  clientAddress: z.string().optional(),
  date: z.string(),
  timeStart: z.string(),
  serviceId: z.string().optional(),
  serviceName: z.string().optional(),
  type: z.enum(['studio', 'home_service']).default('studio'),
  notes: z.string().optional(),
});

export async function publicRoutes(app: FastifyInstance) {
  app.get('/book/:slug', async (request, reply) => {
    const { slug } = request.params as any;
    const settings = await app.prisma.settings.findFirst({ where: { bookingSlug: slug } });
    if (!settings) return reply.status(404).send({ error: 'Halaman tidak ditemukan' });
    const services = await app.prisma.service.findMany({
      where: { userId: settings.userId, isDeleted: false }, orderBy: { category: 'asc' },
    });
    const user = await app.prisma.user.findUnique({ where: { id: settings.userId }, select: { businessName: true, name: true } });
    return {
      business: user?.businessName || user?.name,
      settings: { acceptHomeService: settings.acceptHomeService, acceptStudio: settings.acceptStudio, travelFeePerKm: settings.travelFeePerKm, minHomeServiceFee: settings.minHomeServiceFee, serviceRadiusKm: settings.serviceRadiusKm },
      services,
    };
  });

  app.get('/calendar/:slug', async (request, reply) => {
    const { slug } = request.params as any;
    const { month } = request.query as any;
    const settings = await app.prisma.settings.findFirst({ where: { bookingSlug: slug } });
    if (!settings) return reply.status(404).send({ error: 'Tidak ditemukan' });
    const [y, m] = (month || `${new Date().getFullYear()}-${new Date().getMonth() + 1}`).split('-').map(Number);
    const bookings = await app.prisma.booking.findMany({
      where: { userId: settings.userId, isDeleted: false, status: { notIn: ['cancelled', 'no_show'] }, date: { gte: new Date(y, m-1, 1), lt: new Date(y, m, 1) } },
      select: { date: true, timeStart: true, timeEnd: true },
    });
    const blocks = await app.prisma.calendarBlock.findMany({
      where: { userId: settings.userId, date: { gte: new Date(y, m-1, 1), lt: new Date(y, m, 1) } },
    });
    return { bookings, blocks };
  });

  app.post('/book/:slug', async (request, reply) => {
    const { slug } = request.params as any;
    const body = publicBookingSchema.parse(request.body);
    const settings = await app.prisma.settings.findFirst({ where: { bookingSlug: slug } });
    if (!settings) return reply.status(404).send({ error: 'Halaman tidak ditemukan' });
    let service = null, price = 0, travelFee = 0;
    if (body.serviceId) {
      service = await app.prisma.service.findUnique({ where: { id: body.serviceId } });
      if (service) { price = Number(service.price); body.serviceName = service.name; }
    }
    if (body.type === 'home_service') travelFee = settings.minHomeServiceFee || 25000;
    const timeEnd = service ? new Date(`2000-01-01T${body.timeStart}:00`).getTime() + service.durationMin * 60000 : null;
    const booking = await app.prisma.booking.create({
      data: {
        id: uuidv4(), userId: settings.userId, clientName: body.clientName, clientPhone: body.clientPhone, clientAddress: body.clientAddress,
        date: new Date(body.date), timeStart: new Date(`2000-01-01T${body.timeStart}:00`), timeEnd: timeEnd ? new Date(timeEnd) : null,
        serviceId: body.serviceId, serviceName: body.serviceName, price, travelFee, totalPrice: price + travelFee, type: body.type, notes: body.notes, status: 'pending',
      },
    });
    return { success: true, bookingId: booking.id, message: 'Booking berhasil! Kami akan menghubungi Anda segera.' };
  });

  app.get('/portfolio/:slug', async (request, reply) => {
    const { slug } = request.params as any;
    const portfolio = await app.prisma.portfolio.findFirst({
      where: { slug },
      include: { user: { select: { businessName: true, name: true } }, items: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!portfolio) return reply.status(404).send({ error: 'Portofolio tidak ditemukan' });
    return portfolio;
  });

  app.get('/services/:slug', async (request, reply) => {
    const { slug } = request.params as any;
    const settings = await app.prisma.settings.findFirst({ where: { bookingSlug: slug } });
    if (!settings) return reply.status(404).send({ error: 'Tidak ditemukan' });
    return app.prisma.service.findMany({ where: { userId: settings.userId, isDeleted: false }, orderBy: { category: 'asc' } });
  });
}
