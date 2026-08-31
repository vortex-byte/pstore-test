import { productService } from '../../../services/product.service';
import { createProductSchema, validateBody } from '../../../utils/validation';
import type { ApiResponse } from '../../../types/api';
import type { Product } from '../../../database/schema';

export default defineEventHandler(async (event): Promise<ApiResponse<Product>> => {
  try {
    const rawBody = await readBody(event);
    const body = validateBody(createProductSchema, rawBody);

    const product = await productService.createProduct(body);
    return { success: true, data: product };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Gagal menambahkan produk';
    const statusCode = (error as { statusCode?: number }).statusCode || 400;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
