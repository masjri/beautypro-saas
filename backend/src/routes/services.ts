import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const serviceSchema = z.object({
  name: z.string().min(1),
  category: z.string().optional(),
  description: z.string().optional(),
  price: z.number(),
  durationMin: z.number().min(15),
  isHomeService: z.boolean().default(true),
  isStudio: z.boolean().default(true),
  maxDaily: z.number().optional(),
  photoUrl: z.string().optional(),
});

export async function serviceRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { category } = request.query as any;
    const where: any = { userId, isDeleted: false };
    if (category) where.category = category;
    return app.prisma.service.findMany({ where, orderBy: { name: 'asc' } });
  });

  app.post('/', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const body = serviceSchema.parse(request.body);
    return app.prisma.service.create({ data: { ...body, id: uuidv4(), userId } });
  });

  app.put('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    const body = serviceSchema.partial().parse(request.body);
    return app.prisma.service.update({ where: { id }, data: body });
  });

  app.delete('/:id', { preHandler: [app.authenticate] }, async (request) => {
    const { id } = request.params as any;
    return app.prisma.service.update({ where: { id }, data: { isDeleted: true } });
  });
}
