import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

export async function productRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    return app.prisma.product.findMany({ where: { userId, isDeleted: false }, orderBy: { name: 'asc' } });
  });

  app.post('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const body = request.body as any;
    return app.prisma.product.create({ data: { ...body, id: uuidv4(), userId } });
  });

  app.put('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    return app.prisma.product.update({ where: { id }, data: request.body as any });
  });

  app.delete('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    return app.prisma.product.update({ where: { id }, data: { isDeleted: true } });
  });
}
