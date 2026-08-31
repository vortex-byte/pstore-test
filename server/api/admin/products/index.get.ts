import { productService } from '../../../services/product.service';
import type { ApiResponse } from '../../../types/api';
import type { Product } from '../../../database/schema';

export default defineEventHandler(async (): Promise<ApiResponse<Product[]>> => {
  const products = await productService.getAllProducts();
  return { success: true, data: products };
});
