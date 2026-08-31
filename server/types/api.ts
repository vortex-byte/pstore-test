import type { Product, Invoice, Transaction } from '../database/schema';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface TripayPaymentChannel {
  group: string;
  code: string;
  name: string;
  type: string;
  fee_merchant: { flat: number; percent: number };
  fee_customer: { flat: number; percent: number };
  total_fee: { flat: number; percent: number };
  icon_url: string;
  active: boolean;
}

export interface TripayTransactionData {
  reference: string;
  merchant_ref: string;
  payment_selection_type: string;
  payment_method: string;
  payment_name: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  amount: number;
  fee_merchant: number;
  fee_customer: number;
  total_fee: number;
  amount_received: number;
  pay_code?: string;
  pay_url?: string;
  checkout_url?: string;
  status: string;
  paid_at?: number;
  expired_time?: number;
  qr_string?: string;
  qr_url?: string;
  instructions?: Array<{
    title: string;
    steps: string[];
  }>;
}

export interface InvoiceDetailResponse {
  invoice: Invoice;
  transaction: Transaction | null;
  product: Product | null;
}

export interface TransactionHistoryItem {
  transactionId: number;
  tripayReference: string | null;
  paymentMethod: string;
  paymentStatus: 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED';
  payCode: string | null;
  paidAt: Date | null;
  transactionCreatedAt: Date;
  invoiceId: number;
  invoiceUuid: string;
  merchantRef: string;
  amount: number;
  quantity: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  invoiceStatus: 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED';
  productName: string | null;
  productSku: string | null;
}

export interface CheckoutResult {
  uuid: string;
  checkoutUrl: string | null;
}

export interface TripayCallbackPayload {
  reference: string;
  merchant_ref: string;
  payment_method: string;
  payment_method_code: string;
  total_amount: number;
  fee_merchant: number;
  fee_customer: number;
  total_fee: number;
  amount_received: number;
  is_closed_payment: number;
  status: 'PAID' | 'EXPIRED' | 'FAILED';
  paid_at: number;
  note: string;
}
