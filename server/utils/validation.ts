import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().min(1, 'SKU wajib diisi').max(50, 'SKU maksimal 50 karakter'),
  name: z.string().min(1, 'Nama produk wajib diisi').max(255, 'Nama produk maksimal 255 karakter'),
  price: z.number().int().positive('Harga produk harus berupa angka positif'),
  description: z.string().optional().nullable(),
  imageUrl: z.url('URL gambar tidak valid').optional().or(z.literal('')).nullable(),
});

export const updateProductSchema = createProductSchema.partial();

export const checkoutSchema = z.object({
  productId: z.number().int().positive('ID Produk tidak valid'),
  quantity: z.number().int().positive('Jumlah pesanan minimal 1').default(1),
  paymentMethod: z.string().min(1, 'Metode pembayaran wajib dipilih'),
  buyerName: z.string().min(1, 'Nama pembeli wajib diisi').max(100, 'Nama pembeli maksimal 100 karakter'),
  buyerEmail: z.email('Format email pembeli tidak valid'),
  buyerPhone: z.string().min(8, 'Nomor HP pembeli minimal 8 karakter').max(30, 'Nomor HP pembeli maksimal 30 karakter'),
});

export const adminLoginSchema = z.object({
  email: z.email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

export const idParamSchema = z.object({
  id: z.string().transform((val, ctx) => {
    const parsed = Number.parseInt(String(val), 10);
    if (isNaN(parsed) || parsed <= 0) {
      ctx.issues.push({
        code: "custom",
        message: 'ID tidak valid',
        input: val,
        path: ['id']
      });
      return z.NEVER;
    }
    return parsed;
  }),
});

export const uuidParamSchema = z.object({
  uuid: z.uuid('UUID Invoice tidak valid'),
});

export function validateBody<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstError = result.error.issues[0]?.message || 'Input data tidak valid';
    throw createError({
      statusCode: 400,
      statusMessage: firstError,
    });
  }
  return result.data;
}
