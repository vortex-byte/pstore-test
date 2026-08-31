import { productService } from '../../services/product.service';
import type { ApiResponse } from '../../types/api';
import type { Product } from '../../database/schema';

export default defineEventHandler(async (): Promise<ApiResponse<Product[]>> => {
  try {
    const products = await productService.getAllProducts();
    return { success: true, data: products };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Internal Server Error';
    throw createError({
      statusCode: 500,
      statusMessage: errMessage,
    });
  }
});
