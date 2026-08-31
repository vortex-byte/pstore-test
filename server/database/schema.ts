import { mysqlTable, int, varchar, text, char, mysqlEnum, timestamp, longtext, index } from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

export const products = mysqlTable('products', {
  id: int('id').autoincrement().primaryKey(),
  sku: varchar('sku', { length: 50 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  price: int('price').notNull(),
  description: text('description'),
  imageUrl: varchar('image_url', { length: 500 }),
  createdAt: timestamp('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`CURRENT_TIMESTAMP`).onUpdateNow().notNull(),
});

export const invoiceStatusEnum = mysqlEnum('status', ['UNPAID', 'PAID', 'EXPIRED', 'FAILED']);

export const invoices = mysqlTable('invoices', {
  id: int('id').autoincrement().primaryKey(),
  uuid: char('uuid', { length: 36 }).notNull().unique(),
  merchantRef: varchar('merchant_ref', { length: 100 }).notNull().unique(),
  productId: int('product_id').references(() => products.id, { onDelete: 'set null' }),
  quantity: int('quantity').default(1).notNull(),
  amount: int('amount').notNull(),
  buyerName: varchar('buyer_name', { length: 150 }).notNull(),
  buyerEmail: varchar('buyer_email', { length: 150 }).notNull(),
  buyerPhone: varchar('buyer_phone', { length: 30 }).notNull(),
  status: invoiceStatusEnum.default('UNPAID').notNull(),
  createdAt: timestamp('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`CURRENT_TIMESTAMP`).onUpdateNow().notNull(),
}, (table) => [
  index('idx_invoices_product_id').on(table.productId),
  index('idx_invoices_status').on(table.status),
]);

export const paymentStatusEnum = mysqlEnum('payment_status', ['UNPAID', 'PAID', 'EXPIRED', 'FAILED']);

export const transactions = mysqlTable('transactions', {
  id: int('id').autoincrement().primaryKey(),
  invoiceId: int('invoice_id').notNull().references(() => invoices.id, { onDelete: 'cascade' }),
  tripayReference: varchar('tripay_reference', { length: 100 }),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull(),
  payCode: varchar('pay_code', { length: 100 }),
  qrUrl: text('qr_url'),
  checkoutUrl: text('checkout_url'),
  paymentStatus: paymentStatusEnum.default('UNPAID').notNull(),
  rawResponse: longtext('raw_response'),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`CURRENT_TIMESTAMP`).onUpdateNow().notNull(),
}, (table) => [
  index('idx_transactions_invoice_id').on(table.invoiceId),
  index('idx_transactions_tripay_ref').on(table.tripayReference),
]);

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type Invoice = typeof invoices.$inferSelect;
export type NewInvoice = typeof invoices.$inferInsert;

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
