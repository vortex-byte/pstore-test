import { getRequestURL, getHeader, createError, getCookie } from 'h3';
import { verifyAdminToken } from '../utils/jwt';

export default defineEventHandler((event) => {
  const requestPath = getRequestURL(event).pathname;

  if (
    !requestPath.startsWith('/api/admin') ||
    requestPath === '/api/admin/login' ||
    requestPath === '/api/admin/logout'
  ) {
    return;
  }

  const authHeader = getHeader(event, 'authorization');
  const tokenFromHeader = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
  const tokenFromCookie = getCookie(event, 'admin_token');

  const token = tokenFromHeader || tokenFromCookie;

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: Admin authentication token required',
    });
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: Invalid or expired admin token',
    });
  }

  event.context.admin = payload;
});
