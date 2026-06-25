import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

export async function expenseRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    return app.prisma.expense.findMany({ where: { userId }, orderBy: { date: 'desc' } });
  });

  app.post('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const body = request.body as any;
    return app.prisma.expense.create({ data: { ...body, id: uuidv4(), userId, date: new Date(body.date) } });
  });

  app.put('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    const body = request.body as any;
    if (body.date) body.date = new Date(body.date);
    return app.prisma.expense.update({ where: { id }, data: body });
  });

  app.delete('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    return app.prisma.expense.delete({ where: { id } });
  });
}
