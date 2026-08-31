import { adminAuthService } from '../../services/admin-auth.service';
import { adminLoginSchema, validateBody } from '../../utils/validation';
import type { ApiResponse } from '../../types/api';

export default defineEventHandler(async (event): Promise<ApiResponse<{ token: string }>> => {
  try {
    const rawBody = await readBody(event);
    const { email, password } = validateBody(adminLoginSchema, rawBody);

    const token = await adminAuthService.login(email, password);

    setCookie(event, 'admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return { success: true, data: { token } };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Login gagal';
    const statusCode = (error as { statusCode?: number }).statusCode || 401;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
