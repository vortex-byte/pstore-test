import { deleteCookie } from 'h3';
import type { ApiResponse } from '../../types/api';

export default defineEventHandler((event): ApiResponse<null> => {
  deleteCookie(event, 'admin_token', {
    path: '/',
  });
  return { success: true };
});
