import { productService } from '../../services/product.service';
import { idParamSchema, validateBody } from '../../utils/validation';
import type { ApiResponse } from '../../types/api';
import type { Product } from '../../database/schema';

export default defineEventHandler(async (event): Promise<ApiResponse<Product>> => {
  try {
    const { id } = validateBody(idParamSchema, event.context.params);
    const product = await productService.getProductById(id);
    return { success: true, data: product };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Produk tidak ditemukan';
    const statusCode = (error as { statusCode?: number }).statusCode || 404;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
