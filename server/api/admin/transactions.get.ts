import { invoiceService } from '../../services/invoice.service';
import type { ApiResponse, TransactionHistoryItem } from '../../types/api';

export default defineEventHandler(async (): Promise<ApiResponse<TransactionHistoryItem[]>> => {
  try {
    const transactions = await invoiceService.getAllTransactionsForAdmin();
    return { success: true, data: transactions };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Gagal mengambil riwayat transaksi';
    throw createError({
      statusCode: 500,
      statusMessage: errMessage,
    });
  }
});
