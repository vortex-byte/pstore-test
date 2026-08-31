import { checkoutService } from '../services/checkout.service';
import { idempotencyService } from '../services/idempotency.service';
import { checkoutSchema, validateBody } from '../utils/validation';
import { getHeader, setResponseHeader } from 'h3';
import type { ApiResponse, CheckoutResult } from '../types/api';

export default defineEventHandler(async (event): Promise<ApiResponse<CheckoutResult>> => {
  let idempotencyKey = getHeader(event, 'x-idempotency-key');

  try {
    const rawBody = await readBody(event);
    const validatedBody = validateBody(checkoutSchema, rawBody);

    if (!idempotencyKey) {
      idempotencyKey = idempotencyService.generateFallbackKey(
        validatedBody.buyerEmail,
        validatedBody.productId,
        validatedBody.quantity,
        validatedBody.paymentMethod
      );
    }

    const { state, cachedResult } = await idempotencyService.checkOrAcquireLock(idempotencyKey);

    if (state === 'COMPLETED' && cachedResult) {
      setResponseHeader(event, 'X-Cache', 'HIT-IDEMPOTENT');
      return { success: true, data: cachedResult };
    }

    if (state === 'LOCKED') {
      throw createError({
        statusCode: 409,
        message: 'Pesanan sedang diproses. Mohon tunggu beberapa saat...',
      });
    }

    try {
      const result = await checkoutService.processCheckout({
        productId: validatedBody.productId,
        quantity: validatedBody.quantity,
        paymentMethod: validatedBody.paymentMethod,
        buyerName: validatedBody.buyerName,
        buyerEmail: validatedBody.buyerEmail,
        buyerPhone: validatedBody.buyerPhone,
      });

      await idempotencyService.saveResult(idempotencyKey, result);
      return { success: true, data: result };
    } catch (checkoutError) {
      await idempotencyService.releaseLock(idempotencyKey);
      throw checkoutError;
    }
  } catch (error: unknown) {
    if (idempotencyKey) {
      await idempotencyService.releaseLock(idempotencyKey);
    }
    const isH3Error = typeof error === 'object' && error !== null && 'statusCode' in error;
    const statusCode = isH3Error ? (error as { statusCode: number }).statusCode : 500;
    const errMessage = isH3Error || error instanceof Error ? (error as Error).message : 'Gagal memproses checkout';
    const finalMsg = statusCode === 500 ? 'Gagal memproses checkout. Silakan coba beberapa saat lagi.' : errMessage;
    throw createError({
      statusCode,
      message: finalMsg,
    });
  }
});
