import crypto from 'crypto';
import { logger } from '../utils/logger';
import { cacheService } from './cache.service';
import type { TripayPaymentChannel, TripayTransactionData } from '../types/api';

export interface CreateTransactionPayload {
  merchantRef: string;
  amount: number;
  paymentMethod: string;
  productSku: string;
  productName: string;
  productPrice: number;
  quantity: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
}

export interface TripayApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const TRIPAY_CHANNELS_CACHE_KEY = 'cache:tripay:channels';
const TRIPAY_CHANNELS_CACHE_TTL = 3600;

export class TripayService {
  private apiKey: string;
  private privateKey: string;
  private merchantCode: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.TRIPAY_API_KEY || '';
    this.privateKey = process.env.TRIPAY_PRIVATE_KEY || '';
    this.merchantCode = process.env.TRIPAY_MERCHANT_CODE || '';
    const isSandbox = process.env.TRIPAY_IS_SANDBOX !== 'false';
    this.baseUrl = isSandbox
      ? 'https://tripay.co.id/api-sandbox'
      : 'https://tripay.co.id/api';
  }

  generateSignature(merchantRef: string, amount: number): string {
    if (!this.privateKey || !this.merchantCode) {
      throw new Error('TriPay Private Key or Merchant Code not yet configured');
    }
    return crypto
      .createHmac('sha256', this.privateKey)
      .update(this.merchantCode + merchantRef + amount)
      .digest('hex');
  }

  verifyCallbackSignature(rawBody: string, signature: string): boolean {
    if (!this.privateKey || !signature) {
      return false;
    }
    const computedSignature = crypto
      .createHmac('sha256', this.privateKey)
      .update(rawBody)
      .digest('hex');

    const sigBuffer = Buffer.from(signature, 'utf8');
    const compBuffer = Buffer.from(computedSignature, 'utf8');

    if (sigBuffer.length !== compBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(sigBuffer, compBuffer);
  }

  async getPaymentChannels(): Promise<TripayPaymentChannel[]> {
    return await cacheService.getOrFetch<TripayPaymentChannel[]>(
      TRIPAY_CHANNELS_CACHE_KEY,
      TRIPAY_CHANNELS_CACHE_TTL,
      async () => {
        try {
          const response = await fetch(`${this.baseUrl}/merchant/payment-channel`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
            },
          });

          const data: TripayApiResponse<TripayPaymentChannel[]> = await response.json();
          if (!data.success) {
            logger.error('Failed to fetch TriPay payment channels', { data });
            throw new Error(data.message || 'Gagal mengambil metode pembayaran');
          }

          return data.data;
        } catch (error: unknown) {
          const errMessage = error instanceof Error ? error.message : 'Unknown error';
          logger.error('Error fetching TriPay payment channels', { error: errMessage });
          throw error;
        }
      }
    );
  }

  async createTransaction(payload: CreateTransactionPayload): Promise<TripayTransactionData> {
    const signature = this.generateSignature(payload.merchantRef, payload.amount);

    const tripayPayload = {
      method: payload.paymentMethod,
      merchant_ref: payload.merchantRef,
      amount: payload.amount,
      customer_name: payload.buyerName,
      customer_email: payload.buyerEmail,
      customer_phone: payload.buyerPhone,
      order_items: [
        {
          sku: payload.productSku,
          name: payload.productName,
          price: payload.productPrice,
          quantity: payload.quantity,
        },
      ],
      signature,
    };

    logger.info('Sending transaction request to TriPay', { merchantRef: payload.merchantRef });

    try {
      const response = await fetch(`${this.baseUrl}/transaction/create`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tripayPayload),
      });

      const data: TripayApiResponse<TripayTransactionData> = await response.json();
      if (!data.success) {
        logger.error('TriPay transaction creation failed', { responseData: data });
        throw new Error(data.message || 'Gagal membuat transaksi ke TriPay');
      }

      logger.info('TriPay transaction created successfully', { reference: data.data.reference });
      return data.data;
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Error requesting transaction from TriPay', { error: errMessage });
      throw error;
    }
  }
}

export const tripayService = new TripayService();
