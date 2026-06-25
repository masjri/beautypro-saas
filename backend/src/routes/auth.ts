import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  businessName: z.string().min(1),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function authRoutes(app: FastifyInstance) {
  // Register
  app.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);
    
    const existing = await app.prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return reply.status(409).send({ error: 'Email sudah terdaftar' });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const referralCode = `BP-${body.businessName.replace(/[^a-zA-Z]/g, '').slice(0, 6).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const user = await app.prisma.user.create({
      data: {
        email: body.email,
        passwordHash,
        name: body.name,
        businessName: body.businessName,
        phone: body.phone,
        role: 'owner',
        referralCode,
      },
    });

    // Create default settings
    await app.prisma.settings.create({
      data: {
        userId: user.id,
        businessName: body.businessName,
        bookingSlug: body.businessName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-'),
        portfolioSlug: `${body.businessName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-portfolio`,
      },
    });

    // Create trial subscription
    const trialExpiry = new Date();
    trialExpiry.setDate(trialExpiry.getDate() + 14);
    await app.prisma.subscription.create({
      data: {
        userId: user.id,
        plan: 'pro',
        isTrialActive: true,
        trialExpiresAt: trialExpiry,
      },
    });

    const token = app.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
      businessName: user.businessName,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      businessName: user.businessName,
      role: user.role,
      referralCode: user.referralCode,
      token,
    };
  });

  // Login
  app.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body);

    const user = await app.prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      return reply.status(401).send({ error: 'Email atau password salah' });
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: 'Email atau password salah' });
    }

    const token = app.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
      businessName: user.businessName,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        businessName: user.businessName,
        role: user.role,
      },
    };
  });

  // Get current user
  app.get('/me', { preHandler: [app.authenticate] }, async (request) => {
    const { userId } = request.user as any;
    const user = await app.prisma.user.findUnique({
      where: { id: userId },
      include: { settings: true, subscription: true },
    });
    if (!user) throw new Error('User not found');
    
    const { passwordHash, ...safe } = user as any;
    return safe;
  });

  // Register staff (owner only)
  app.post('/register-staff', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { userId, role } = request.user as any;
    if (role !== 'owner') {
      return reply.status(403).send({ error: 'Hanya owner yang bisa menambah staff' });
    }

    const body = registerSchema.parse(request.body);
    const passwordHash = await bcrypt.hash(body.password, 10);

    const staff = await app.prisma.user.create({
      data: {
        email: body.email,
        passwordHash,
        name: body.name,
        role: 'staff',
        workspaceId: userId,
      },
    });

    return { id: staff.id, email: staff.email, name: staff.name, role: staff.role };
  });
}
