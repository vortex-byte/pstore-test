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
    const isH3Error = typeof error === 'object' && error !== null && 'statusCode' in error;
    const statusCode = isH3Error ? (error as { statusCode: number }).statusCode : 404;
    const errMessage = isH3Error || error instanceof Error ? (error as Error).message : 'Produk tidak ditemukan';
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
