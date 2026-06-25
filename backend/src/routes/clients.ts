import { FastifyInstance } from 'fastify';

export async function clientRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { search } = request.query as any;
    const where: any = { userId };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }
    return app.prisma.client.findMany({ where, orderBy: { lastVisit: 'desc' } });
  });

  app.get('/:id', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { userId } = request.user as any;
    const { id } = request.params as any;
    const client = await app.prisma.client.findFirst({ where: { id, userId } });
    if (!client) return reply.status(404).send({ error: 'Klien tidak ditemukan' });
    const bookings = await app.prisma.booking.findMany({
      where: { userId, clientPhone: client.phone, isDeleted: false },
      orderBy: { date: 'desc' }, take: 20,
    });
    return { ...client, bookings };
  });

  app.put('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    return app.prisma.client.update({ where: { id }, data: request.body as any });
  });
}
