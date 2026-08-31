import { productService } from '../../../services/product.service';
import { idParamSchema, validateBody } from '../../../utils/validation';
import type { ApiResponse } from '../../../types/api';

export default defineEventHandler(async (event): Promise<ApiResponse<null>> => {
  try {
    const { id } = validateBody(idParamSchema, event.context.params);
    await productService.deleteProduct(id);
    return { success: true };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Gagal menghapus produk';
    const statusCode = (error as { statusCode?: number }).statusCode || 400;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
