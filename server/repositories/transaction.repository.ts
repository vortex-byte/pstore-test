import { eq, desc } from 'drizzle-orm';
import { db, type DbOrTransaction } from '../database/client';
import { transactions, invoices, products, type Transaction, type NewTransaction } from '../database/schema';
import type { TransactionHistoryItem } from '../types/api';

export class TransactionRepository {
  async create(data: NewTransaction, dbClient: DbOrTransaction = db): Promise<Transaction> {
    const [result] = await dbClient.insert(transactions).values(data);
    const results = await dbClient.select().from(transactions).where(eq(transactions.id, result.insertId)).limit(1);
    if (!results[0]) {
      throw new Error('Gagal mencatat transaksi');
    }
    return results[0];
  }

  async findByInvoiceId(invoiceId: number, dbClient: DbOrTransaction = db): Promise<Transaction | undefined> {
    const results = await dbClient
      .select()
      .from(transactions)
      .where(eq(transactions.invoiceId, invoiceId))
      .orderBy(desc(transactions.id))
      .limit(1);
    return results[0];
  }

  async findByTripayReference(tripayReference: string, dbClient: DbOrTransaction = db): Promise<Transaction | undefined> {
    const results = await dbClient
      .select()
      .from(transactions)
      .where(eq(transactions.tripayReference, tripayReference))
      .limit(1);
    return results[0];
  }

  async updatePaymentStatus(
    id: number,
    paymentStatus: 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED',
    rawResponse: string,
    paidAt?: Date,
    dbClient: DbOrTransaction = db
  ): Promise<void> {
    await dbClient
      .update(transactions)
      .set({
        paymentStatus,
        rawResponse,
        paidAt: paidAt || (paymentStatus === 'PAID' ? new Date() : null),
      })
      .where(eq(transactions.id, id));
  }

  async findAllHistory(): Promise<TransactionHistoryItem[]> {
    return await db
      .select({
        transactionId: transactions.id,
        tripayReference: transactions.tripayReference,
        paymentMethod: transactions.paymentMethod,
        paymentStatus: transactions.paymentStatus,
        payCode: transactions.payCode,
        paidAt: transactions.paidAt,
        transactionCreatedAt: transactions.createdAt,
        invoiceId: invoices.id,
        invoiceUuid: invoices.uuid,
        merchantRef: invoices.merchantRef,
        amount: invoices.amount,
        quantity: invoices.quantity,
        buyerName: invoices.buyerName,
        buyerEmail: invoices.buyerEmail,
        buyerPhone: invoices.buyerPhone,
        invoiceStatus: invoices.status,
        productName: products.name,
        productSku: products.sku,
      })
      .from(transactions)
      .innerJoin(invoices, eq(transactions.invoiceId, invoices.id))
      .leftJoin(products, eq(invoices.productId, products.id))
      .orderBy(desc(transactions.id));
  }
}

export const transactionRepository = new TransactionRepository();
