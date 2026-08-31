import { eq } from 'drizzle-orm';
import { db, type DbOrTransaction } from '../database/client';
import { invoices, type Invoice, type NewInvoice } from '../database/schema';

export class InvoiceRepository {
  async create(data: NewInvoice, dbClient: DbOrTransaction = db): Promise<Invoice> {
    const [result] = await dbClient.insert(invoices).values(data);
    const results = await dbClient.select().from(invoices).where(eq(invoices.id, result.insertId)).limit(1);
    if (!results[0]) {
      throw new Error('Gagal membuat invoice');
    }
    return results[0];
  }

  async findByUuid(uuid: string, dbClient: DbOrTransaction = db): Promise<Invoice | undefined> {
    const results = await dbClient.select().from(invoices).where(eq(invoices.uuid, uuid)).limit(1);
    return results[0];
  }

  async findByMerchantRef(merchantRef: string, dbClient: DbOrTransaction = db): Promise<Invoice | undefined> {
    const results = await dbClient.select().from(invoices).where(eq(invoices.merchantRef, merchantRef)).limit(1);
    return results[0];
  }

  async updateStatus(id: number, status: 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED', dbClient: DbOrTransaction = db): Promise<void> {
    await dbClient.update(invoices).set({ status }).where(eq(invoices.id, id));
  }

  async findAllWithDetails(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(invoices.id);
  }
}

export const invoiceRepository = new InvoiceRepository();
