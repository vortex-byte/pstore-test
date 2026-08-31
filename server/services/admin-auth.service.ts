import { signAdminToken } from '../utils/jwt';

export class AdminAuthService {
  async login(email: string, password: string): Promise<string> {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error('Admin credentials not yet configured');
    }

    if (email !== adminEmail || password !== adminPassword) {
      throw new Error('Email or password is invalid');
    }

    return signAdminToken({ email, role: 'admin' });
  }
}

export const adminAuthService = new AdminAuthService();
