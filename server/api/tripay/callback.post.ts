import { checkoutService } from '../../services/checkout.service';
import { getHeader, readRawBody } from 'h3';
import type { ApiResponse, TripayCallbackPayload } from '../../types/api';

export default defineEventHandler(async (event): Promise<ApiResponse<null>> => {
  try {
    const rawBody = (await readRawBody(event, 'utf-8')) || '';
    const signature = getHeader(event, 'x-callback-signature') || '';

    if (!signature) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Signature header missing',
      });
    }

    let body: TripayCallbackPayload;
    try {
      body = JSON.parse(rawBody);
    } catch {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid JSON payload',
      });
    }

    await checkoutService.handleTripayCallback(rawBody, signature, body);
    return { success: true };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Callback failed';
    const statusCode = (error as { statusCode?: number }).statusCode || 400;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
