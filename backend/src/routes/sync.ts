import { FastifyInstance } from 'fastify';

export async function syncRoutes(app: FastifyInstance) {
  function createSyncHandler(model: string, bodyKey: string) {
    return {
      get: async (request: any) => {
        const { userId } = request.user;
        const items = await (app.prisma as any)[model].findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
        });
        return { [bodyKey]: items };
      },
      post: async (request: any) => {
        const { userId } = request.user;
        const items = request.body[bodyKey] || [];
        const results = [];
        for (const item of items) {
          const { id, ...data } = item;
          const result = await (app.prisma as any)[model].upsert({
            where: { id },
            create: { ...data, userId, id },
            update: { ...data },
          });
          results.push(result);
        }
        return { [bodyKey]: results, synced: results.length };
      },
    };
  }

  const entities = [
    { model: 'service', key: 'services', path: 'services' },
    { model: 'booking', key: 'bookings', path: 'bookings' },
    { model: 'client', key: 'clients', path: 'clients' },
    { model: 'invoice', key: 'invoices', path: 'invoices' },
    { model: 'payment', key: 'payments', path: 'payments' },
    { model: 'product', key: 'products', path: 'products' },
    { model: 'expense', key: 'expenses', path: 'expenses' },
    { model: 'calendarBlock', key: 'blocks', path: 'calendar-blocks' },
  ];

  for (const entity of entities) {
    const handler = createSyncHandler(entity.model, entity.key);
    app.get(`/${entity.path}`, { preHandler: [app.authenticate] }, handler.get);
    app.post(`/${entity.path}`, { preHandler: [app.authenticate] }, handler.post);
  }

  app.get('/settings', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    return app.prisma.settings.findUnique({ where: { userId } });
  });

  app.post('/settings', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const data = request.body as any;
    return app.prisma.settings.upsert({
      where: { userId },
      create: { ...data, userId },
      update: data,
    });
  });

  app.get('/check', { preHandler: [app.authenticate] }, async () => {
    return { hasChanges: false, serverTime: new Date().toISOString() };
  });

  app.get('/booking-slug', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const settings = await app.prisma.settings.findUnique({ where: { userId } });
    return { slug: settings?.bookingSlug || null };
  });

  app.get('/portfolio', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    return app.prisma.portfolio.findUnique({
      where: { userId },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
  });
}
