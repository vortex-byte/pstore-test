import type { ClassValue } from "clsx"
import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const paymentStatusMap = (text: string) => {
  switch (text.toLocaleLowerCase()) {
    case 'paid':
      return 'Lunas';
    case 'unpaid':
      return 'Menunggu Pembayaran';
    case 'expired':
      return 'Kadaluarsa';
    case 'failed':
      return 'Gagal';
    default:
      return text;
  }
}