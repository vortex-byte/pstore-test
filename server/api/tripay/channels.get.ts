import { tripayService } from '../../services/tripay.service';
import type { ApiResponse, TripayPaymentChannel } from '../../types/api';

export default defineEventHandler(async (): Promise<ApiResponse<TripayPaymentChannel[]>> => {
  try {
    const channels = await tripayService.getPaymentChannels();
    return { success: true, data: channels };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Gagal mengambil metode pembayaran';
    throw createError({
      statusCode: 500,
      statusMessage: errMessage,
    });
  }
});
