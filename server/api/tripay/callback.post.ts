import { checkoutService } from '../../services/checkout.service';
import { getHeader, readRawBody } from 'h3';
import type { ApiResponse, TripayCallbackPayload } from '../../types/api';

export default defineEventHandler(async (event): Promise<ApiResponse<null>> => {
  try {
    const rawBody = (await readRawBody(event, 'utf-8')) || '';
    const signature = getHeader(event, 'x-callback-signature') || '';
    const body: TripayCallbackPayload = JSON.parse(rawBody);

    await checkoutService.handleTripayCallback(rawBody, signature, body);
    return { success: true };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Callback failed';
    throw createError({
      statusCode: 400,
      statusMessage: errMessage,
    });
  }
});
