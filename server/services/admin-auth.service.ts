import { signAdminToken } from '../utils/jwt';

export class AdminAuthService {
  async login(email: string, password: string): Promise<string> {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@store.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'adminpassword123';

    if (email !== adminEmail || password !== adminPassword) {
      throw new Error('Email atau password admin salah');
    }

    return signAdminToken({ email, role: 'admin' });
  }
}

export const adminAuthService = new AdminAuthService();
