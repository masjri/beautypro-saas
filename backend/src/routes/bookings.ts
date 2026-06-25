import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const createBookingSchema = z.object({
  clientName: z.string().min(1),
  clientPhone: z.string().optional(),
  clientAddress: z.string().optional(),
  clientLatitude: z.number().optional(),
  clientLongitude: z.number().optional(),
  date: z.string(),
  timeStart: z.string(),
  serviceId: z.string().optional(),
  serviceName: z.string().optional(),
  price: z.number().optional(),
  travelFee: z.number().default(0),
  type: z.enum(['studio', 'home_service']).default('studio'),
  notes: z.string().optional(),
  staffId: z.number().optional(),
  depositAmount: z.number().default(0),
});

export async function bookingRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { status, date, month } = request.query as any;
    const where: any = { userId, isDeleted: false };
    if (status) where.status = status;
    if (date) where.date = new Date(date);
    if (month) {
      const [y, m] = month.split('-').map(Number);
      where.date = { gte: new Date(y, m - 1, 1), lt: new Date(y, m, 1) };
    }
    return app.prisma.booking.findMany({
      where,
      orderBy: [{ date: 'asc' }, { timeStart: 'asc' }],
      include: { service: true, staff: { select: { id: true, name: true } } },
    });
  });

  app.get('/today', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    return app.prisma.booking.findMany({
      where: { userId, isDeleted: false, date: { gte: today, lt: tomorrow } },
      orderBy: { timeStart: 'asc' },
      include: { service: true, staff: { select: { id: true, name: true } } },
    });
  });

  app.get('/calendar', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { month } = request.query as any;
    const [y, m] = (month || `${new Date().getFullYear()}-${new Date().getMonth() + 1}`).split('-').map(Number);
    const bookings = await app.prisma.booking.findMany({
      where: { userId, isDeleted: false, date: { gte: new Date(y, m-1, 1), lt: new Date(y, m, 1) } },
      orderBy: [{ date: 'asc' }, { timeStart: 'asc' }],
      include: { service: true },
    });
    const blocks = await app.prisma.calendarBlock.findMany({
      where: { userId, date: { gte: new Date(y, m-1, 1), lt: new Date(y, m, 1) } },
    });
    return { bookings, blocks };
  });

  app.post('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const body = createBookingSchema.parse(request.body);
    let timeEnd = null;
    if (body.serviceId) {
      const service = await app.prisma.service.findUnique({ where: { id: body.serviceId } });
      if (service) {
        const [h, m] = body.timeStart.split(':').map(Number);
        const endMin = h * 60 + m + service.durationMin;
        timeEnd = new Date(2000, 0, 1, Math.floor(endMin / 60), endMin % 60);
      }
    }
    const totalPrice = (body.price || 0) + body.travelFee;
    const booking = await app.prisma.booking.create({
      data: {
        id: uuidv4(), userId, ...body,
        date: new Date(body.date),
        timeStart: new Date(`2000-01-01T${body.timeStart}:00`),
        timeEnd, totalPrice,
      },
    });
    if (body.clientPhone) {
      const existing = await app.prisma.client.findFirst({ where: { userId, phone: body.clientPhone } });
      if (existing) {
        await app.prisma.client.update({ where: { id: existing.id }, data: { totalVisits: { increment: 1 }, lastVisit: new Date(body.date) } });
      } else {
        await app.prisma.client.create({
          data: { id: uuidv4(), userId, name: body.clientName, phone: body.clientPhone, address: body.clientAddress, totalVisits: 1, lastVisit: new Date(body.date) },
        });
      }
    }
    return booking;
  });

  app.get('/:id', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { userId } = request.user as any;
    const { id } = request.params as any;
    const booking = await app.prisma.booking.findFirst({
      where: { id, userId },
      include: { service: true, staff: { select: { id: true, name: true } }, invoices: true, payments: true },
    });
    if (!booking) return reply.status(404).send({ error: 'Booking tidak ditemukan' });
    return booking;
  });

  app.post('/:id/status', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    const { status, cancellationReason } = request.body as any;
    return app.prisma.booking.update({
      where: { id },
      data: { status, ...(cancellationReason ? { cancellationReason } : {}) },
    });
  });

  app.delete('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    return app.prisma.booking.update({ where: { id }, data: { isDeleted: true } });
  });
}
