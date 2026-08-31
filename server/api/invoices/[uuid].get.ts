import { invoiceService } from '../../services/invoice.service';
import { uuidParamSchema, validateBody } from '../../utils/validation';
import type { ApiResponse, InvoiceDetailResponse } from '../../types/api';

export default defineEventHandler(async (event): Promise<ApiResponse<InvoiceDetailResponse>> => {
  try {
    const { uuid } = validateBody(uuidParamSchema, event.context.params);
    const data = await invoiceService.getInvoiceByUuid(uuid);
    return { success: true, data };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Invoice tidak ditemukan';
    const statusCode = (error as { statusCode?: number }).statusCode || 404;
    throw createError({
      statusCode,
      statusMessage: errMessage,
    });
  }
});
