import { invoiceRepository } from '../repositories/invoice.repository';
import { transactionRepository } from '../repositories/transaction.repository';
import { productRepository } from '../repositories/product.repository';
import type { InvoiceDetailResponse, TransactionHistoryItem } from '../types/api';

export class InvoiceService {
  async getInvoiceByUuid(uuid: string): Promise<InvoiceDetailResponse> {
    const invoice = await invoiceRepository.findByUuid(uuid);
    if (!invoice) {
      throw new Error('Invoice tidak ditemukan');
    }

    const transaction = await transactionRepository.findByInvoiceId(invoice.id);
    let product = null;

    if (invoice.productId) {
      product = await productRepository.findById(invoice.productId);
    }

    return {
      invoice,
      transaction: transaction || null,
      product: product || null,
    };
  }

  async getAllTransactionsForAdmin(): Promise<TransactionHistoryItem[]> {
    return await transactionRepository.findAllHistory();
  }
}

export const invoiceService = new InvoiceService();
