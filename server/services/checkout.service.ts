import { uuidv7 } from 'uuidv7';
import { db } from '../database/client';
import { productRepository } from '../repositories/product.repository';
import { invoiceRepository } from '../repositories/invoice.repository';
import { transactionRepository } from '../repositories/transaction.repository';
import { tripayService } from './tripay.service';
import { logger } from '../utils/logger';
import type { CheckoutResult, TripayCallbackPayload } from '../types/api';

export interface CheckoutRequest {
  productId: number;
  quantity: number;
  paymentMethod: string;
  buyerEmail: string;
  buyerPhone: string;
}

export class CheckoutService {
  async processCheckout(request: CheckoutRequest): Promise<CheckoutResult> {
    const product = await productRepository.findById(request.productId);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }

    const quantity = request.quantity || 1;
    const totalAmount = product.price * quantity;
    const invoiceUuid = uuidv7();
    const merchantRef = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    logger.info('Starting checkout transaction', { merchantRef, productId: product.id });

    return await db.transaction(async (tx) => {
      const invoice = await invoiceRepository.create(
        {
          uuid: invoiceUuid,
          merchantRef,
          productId: product.id,
          quantity,
          amount: totalAmount,
          buyerEmail: request.buyerEmail,
          buyerPhone: request.buyerPhone,
          status: 'UNPAID',
        },
        tx
      );

      const tripayData = await tripayService.createTransaction({
        merchantRef,
        amount: totalAmount,
        paymentMethod: request.paymentMethod,
        productName: product.name,
        productPrice: product.price,
        quantity,
        buyerName: request.buyerEmail.split('@')[0],
        buyerEmail: request.buyerEmail,
        buyerPhone: request.buyerPhone,
      });

      await transactionRepository.create(
        {
          invoiceId: invoice.id,
          tripayReference: tripayData.reference,
          paymentMethod: request.paymentMethod,
          payCode: tripayData.pay_code || tripayData.pay_url || null,
          qrUrl: tripayData.qr_url || null,
          checkoutUrl: tripayData.checkout_url || null,
          paymentStatus: 'UNPAID',
          rawResponse: JSON.stringify(tripayData),
        },
        tx
      );

      logger.info('Checkout processed successfully', { invoiceUuid, merchantRef });
      return {
        uuid: invoiceUuid,
        checkoutUrl: tripayData.checkout_url || null,
      };
    });
  }

  async handleTripayCallback(rawBody: string, signature: string, payload: TripayCallbackPayload): Promise<void> {
    const isValid = tripayService.verifyCallbackSignature(rawBody, signature);
    if (!isValid) {
      logger.error('Invalid TriPay callback signature received');
      throw new Error('Invalid signature');
    }

    const { merchant_ref, status } = payload;
    logger.info('Processing TriPay callback', { merchant_ref, status });

    await db.transaction(async (tx) => {
      const invoice = await invoiceRepository.findByMerchantRef(merchant_ref, tx);
      if (!invoice) {
        logger.error('Invoice not found for callback', { merchant_ref });
        throw new Error('Invoice not found');
      }

      const transaction = await transactionRepository.findByInvoiceId(invoice.id, tx);
      if (!transaction) {
        logger.error('Transaction record not found for invoice', { invoiceId: invoice.id });
        throw new Error('Transaction not found');
      }

      let newStatus: 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED' = 'UNPAID';
      if (status === 'PAID') newStatus = 'PAID';
      else if (status === 'EXPIRED') newStatus = 'EXPIRED';
      else if (status === 'FAILED') newStatus = 'FAILED';

      await invoiceRepository.updateStatus(invoice.id, newStatus, tx);
      await transactionRepository.updatePaymentStatus(
        transaction.id,
        newStatus,
        JSON.stringify(payload),
        status === 'PAID' ? new Date() : undefined,
        tx
      );

      logger.info('Updated invoice and transaction status from callback', { merchant_ref, newStatus });
    });
  }
}

export const checkoutService = new CheckoutService();
