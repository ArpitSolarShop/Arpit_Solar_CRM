import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';
const { authenticator } = require('otplib');
import * as QRCode from 'qrcode';

// Simple JWT-like token generation (production would use @nestjs/jwt)
function generateToken(payload: any): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now(), exp: Date.now() + 15 * 60 * 1000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', 'alpha-secret-key').update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token: string): any {
  try {
    const [header, body, signature] = token.split('.');
    const expectedSig = crypto.createHmac('sha256', 'alpha-secret-key').update(`${header}.${body}`).digest('base64url');
    if (signature !== expectedSig) throw new Error('Invalid signature');
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (payload.exp < Date.now()) throw new Error('Token expired');
    return payload;
  } catch {
    throw new UnauthorizedException('Invalid or expired token');
  }
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + 'alpha-salt').digest('hex');
}

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
    tenantId?: string;
  }) {
    // Auto-create dev tenant if needed
    let tenantId = data.tenantId || 'dev-tenant-001';
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) {
      await this.prisma.tenant.create({
        data: { id: tenantId, name: 'Alpha Development', subdomain: 'dev', plan: 'STARTER', maxAgents: 100 },
      });
    }

    const user = await this.prisma.user.create({
      data: {
        tenantId,
        email: data.email,
        passwordHash: hashPassword(data.password),
        firstName: data.firstName,
        lastName: data.lastName,
        role: (data.role as any) || 'AGENT',
      },
    });

    const token = generateToken({ userId: user.id, tenantId, role: user.role });
    return { token, user: { id: user.id, email: user.email, firstName: user.firstName, role: user.role } };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } }) as any;
    if (!user || user.passwordHash !== hashPassword(password)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    
    if (user.mfaEnabled) {
      return { 
        mfaRequired: true, 
        userId: user.id,
        message: 'Multi-factor authentication required.'
      };
    }

    const token = generateToken({ userId: user.id, tenantId: user.tenantId, role: user.role });
    return {
      token,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    };
  }

  async getProfile(token: string) {
    const payload = verifyToken(token);
    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, agentStatus: true, tenantId: true, teamId: true },
    });
    return user;
  }

  async listUsers(tenantId?: string) {
    return this.prisma.user.findMany({
      where: tenantId ? { tenantId } : undefined,
      select: { id: true, email: true, firstName: true, lastName: true, role: true, agentStatus: true, isActive: true, lastLoginAt: true, mfaEnabled: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── MFA Logic ──
  async generateMfaSecret(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } }) as any;
    if (!user) throw new NotFoundException('User not found');

    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(user.email, 'AlphaCRM', secret);
    const qrCode = await QRCode.toDataURL(otpauth);

    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: secret },
    });

    return { secret, qrCode };
  }

  async verifyAndEnableMfa(userId: string, token: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } }) as any;
    if (!user || !user.mfaSecret) throw new UnauthorizedException('MFA not set up');

    const isValid = authenticator.verify({ token, secret: user.mfaSecret });
    if (!isValid) throw new UnauthorizedException('Invalid MFA token');

    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaEnabled: true },
    });

    return { success: true };
  }
}
