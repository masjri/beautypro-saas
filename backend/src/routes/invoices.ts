import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

export async function invoiceRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { status } = request.query as any;
    const where: any = { userId };
    if (status) where.status = status;
    return app.prisma.invoice.findMany({ where, orderBy: { createdAt: 'desc' } });
  });

  app.post('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const body = request.body as any;
    const subtotal = (body.items || []).reduce((s: number, i: any) => s + (i.price * (i.qty || 1)), 0);
    const total = subtotal + (body.travelFee || 0) - (body.discount || 0);
    return app.prisma.invoice.create({
      data: { id: uuidv4(), userId, ...body, subtotal, total, items: body.items || [] },
    });
  });

  app.get('/:id', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as any;
    const inv = await app.prisma.invoice.findUnique({ where: { id }, include: { payments: true, booking: true } });
    if (!inv) return reply.status(404).send({ error: 'Invoice tidak ditemukan' });
    return inv;
  });

  app.post('/:id/pay', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { id } = request.params as any;
    const { amount, method, reference } = request.body as any;
    const payment = await app.prisma.payment.create({
      data: { id: uuidv4(), userId, invoiceId: id, amount, method, reference, date: new Date() },
    });
    const inv = await app.prisma.invoice.findUnique({ where: { id }, include: { payments: true } });
    const totalPaid = (inv?.payments || []).reduce((s, p) => s + Number(p.amount), 0) + amount;
    await app.prisma.invoice.update({
      where: { id },
      data: { status: totalPaid >= Number(inv?.total || 0) ? 'paid' : 'partial', paymentMethod: method },
    });
    return payment;
  });
}
