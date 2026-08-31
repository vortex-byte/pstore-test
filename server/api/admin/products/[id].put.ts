import { productService } from '../../../services/product.service';
import { updateProductSchema, validateBody, idParamSchema } from '../../../utils/validation';
import type { ApiResponse } from '../../../types/api';
import type { Product } from '../../../database/schema';

export default defineEventHandler(async (event): Promise<ApiResponse<Product>> => {
  try {
    const { id } = validateBody(idParamSchema, event.context.params);
    const rawBody = await readBody(event);
    const body = validateBody(updateProductSchema, rawBody);

    const product = await productService.updateProduct(id, body);
    return { success: true, data: product };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Gagal memperbarui produk';
    const statusCode = (error as { statusCode?: number }).statusCode || 400;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
