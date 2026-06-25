import { FastifyInstance } from 'fastify';

export async function dashboardRoutes(app: FastifyInstance) {
  app.get('/stats', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [monthBookings, monthInvoices, totalClients, todayBookings, pendingBookings, homeServiceBookings] = await Promise.all([
      app.prisma.booking.count({ where: { userId, isDeleted: false, date: { gte: startOfMonth } } }),
      app.prisma.invoice.findMany({ where: { userId, status: 'paid', createdAt: { gte: startOfMonth } } }),
      app.prisma.client.count({ where: { userId } }),
      app.prisma.booking.count({ where: { userId, isDeleted: false, date: { gte: today, lt: tomorrow } } }),
      app.prisma.booking.count({ where: { userId, isDeleted: false, status: 'pending' } }),
      app.prisma.booking.count({ where: { userId, isDeleted: false, type: 'home_service', date: { gte: startOfMonth } } }),
    ]);

    const monthRevenue = monthInvoices.reduce((s, i) => s + Number(i.total || 0), 0);

    return {
      monthBookings, monthRevenue, totalClients, todayBookings, pendingBookings,
      homeServiceRatio: monthBookings > 0 ? Math.round((homeServiceBookings / monthBookings) * 100) : 0,
    };
  });

  app.get('/analytics', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const { period } = request.query as any;
    const now = new Date();
    const startDate = period === 'year' ? new Date(now.getFullYear(), 0, 1) : new Date(now.getFullYear(), now.getMonth(), 1);
    const groupBy = period === 'year' ? 'month' : 'day';

    const [bookings, invoices] = await Promise.all([
      app.prisma.booking.findMany({ where: { userId, isDeleted: false, date: { gte: startDate } }, select: { date: true, status: true, totalPrice: true, type: true, serviceName: true } }),
      app.prisma.invoice.findMany({ where: { userId, createdAt: { gte: startDate }, status: 'paid' }, select: { total: true, createdAt: true } }),
    ]);

    const revenueByPeriod: Record<string, number> = {};
    for (const inv of invoices) {
      const key = groupBy === 'day' ? inv.createdAt.toISOString().slice(0, 10) : inv.createdAt.toISOString().slice(0, 7);
      revenueByPeriod[key] = (revenueByPeriod[key] || 0) + Number(inv.total);
    }

    const serviceCount: Record<string, number> = {};
    for (const b of bookings) { if (b.serviceName) serviceCount[b.serviceName] = (serviceCount[b.serviceName] || 0) + 1; }

    const statusCount: Record<string, number> = {};
    for (const b of bookings) { statusCount[b.status] = (statusCount[b.status] || 0) + 1; }

    return { revenueByPeriod, servicePopularity: serviceCount, statusDistribution: statusCount, totalRevenue: Object.values(revenueByPeriod).reduce((s, v) => s + v, 0), totalBookings: bookings.length };
  });
}
