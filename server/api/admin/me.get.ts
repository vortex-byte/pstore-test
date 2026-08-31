import type { ApiResponse } from '../../types/api';
import type { AdminJwtPayload } from '../../utils/jwt';

export default defineEventHandler(async (event): Promise<ApiResponse<AdminJwtPayload>> => {
  const admin = event.context.admin as AdminJwtPayload;
  return {
    success: true,
    data: admin,
  };
});
