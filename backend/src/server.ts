import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { authRoutes } from './routes/auth.js';
import { syncRoutes } from './routes/sync.js';
import { bookingRoutes } from './routes/bookings.js';
import { serviceRoutes } from './routes/services.js';
import { clientRoutes } from './routes/clients.js';
import { invoiceRoutes } from './routes/invoices.js';
import { publicRoutes } from './routes/public.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { settingsRoutes } from './routes/settings.js';
import { productRoutes } from './routes/products.js';
import { expenseRoutes } from './routes/expenses.js';

dotenv.config();

const prisma = new PrismaClient();
const app = Fastify({ logger: true });

await app.register(cors, {
  origin: [process.env.FRONTEND_URL || 'http://localhost:3000'],
  credentials: true,
});

await app.register(jwt, {
  secret: process.env.JWT_SECRET || 'beautypro-secret-change-me',
  sign: { expiresIn: '24h' },
});

app.decorate('prisma', prisma);

app.decorate('authenticate', async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
});

app.get('/api/health', async () => ({
  status: 'ok',
  timestamp: new Date().toISOString(),
}));

await app.register(authRoutes, { prefix: '/api/auth' });
await app.register(syncRoutes, { prefix: '/api/sync' });
await app.register(bookingRoutes, { prefix: '/api/bookings' });
await app.register(serviceRoutes, { prefix: '/api/services' });
await app.register(clientRoutes, { prefix: '/api/clients' });
await app.register(invoiceRoutes, { prefix: '/api/invoices' });
await app.register(productRoutes, { prefix: '/api/products' });
await app.register(expenseRoutes, { prefix: '/api/expenses' });
await app.register(publicRoutes, { prefix: '/api/public' });
await app.register(dashboardRoutes, { prefix: '/api/dashboard' });
await app.register(settingsRoutes, { prefix: '/api/settings' });

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001');
    await app.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 BeautyPro API running on port ${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
