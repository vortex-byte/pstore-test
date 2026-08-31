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
        statusMessage: 'Pesanan sedang diproses. Mohon tunggu beberapa saat...',
      });
    }

    try {
      const result = await checkoutService.processCheckout({
        productId: validatedBody.productId,
        quantity: validatedBody.quantity,
        paymentMethod: validatedBody.paymentMethod,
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
    const errMessage = error instanceof Error ? error.message : 'Gagal memproses checkout';
    const statusCode = (error as { statusCode?: number }).statusCode || 500;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
