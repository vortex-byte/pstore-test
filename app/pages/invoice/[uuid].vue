<template>
  <div class="max-w-2xl mx-auto py-4">
    <div v-if="pending" class="h-96 bg-muted animate-pulse rounded-xl"></div>

    <div v-else-if="error"
      class="bg-destructive/10 border border-destructive/20 text-destructive p-6 rounded-xl text-center">
      <h3 class="font-bold text-base mb-2">Invoice Tidak Ditemukan</h3>
      <UiButton as-child variant="destructive">
        <NuxtLink to="/">Kembali</NuxtLink>
      </UiButton>
    </div>

    <UiCard v-else-if="invoice" class="overflow-hidden">
      <!-- Invoice Header Banner -->
      <div
        class="p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/40">
        <div class="flex items-center gap-2">
          <UiBadge
            :variant="invoice.status === 'PAID' ? 'success' : invoice.status === 'UNPAID' ? 'warning' : 'destructive'"
            class="font-bold rounded p-3">
            {{ paymentStatusMap(invoice.status) }}
          </UiBadge>
        </div>
        <div>
          <h2 class="text-lg font-bold text-foreground">{{ invoice.merchantRef }}</h2>
          <span class="text-xs text-muted-foreground">{{ new Date(invoice.createdAt).toLocaleString('id-ID') }}</span>
        </div>
      </div>

      <!-- Payment Code & Instructions Section -->
      <div v-if="invoice.status === 'UNPAID' && transaction" class="p-6 text-center">
        <p class="font-semibold text-sm uppercase tracking-wider mb-1">Petunjuk Pembayaran {{ transaction.paymentMethod
        }}</p>

        <!-- Virtual Account / Pay Code -->
        <div v-if="transaction.payCode" class="mt-3">
          <span class="text-sm text-zinc-500 block mb-2">Kode / Nomor Virtual Account</span>
          <div class="inline-flex items-center gap-2 bg-zinc-100 px-4 py-2 rounded-lg">
            <span class="font-mono text-xl font-bold tracking-widest">{{ transaction.payCode }}</span>
            <UiButton size="xs" variant="outline" @click="copyCode(transaction.payCode)">
              {{ copied ? 'Disalin' : 'Salin' }}
            </UiButton>
          </div>
        </div>

        <!-- QRIS Image -->
        <div v-if="transaction.qrUrl" class="mt-4 flex flex-col items-center">
          <span class="text-xs text-zinc-400 block mb-2">Scan QRIS Di Bawah Ini</span>
          <img :src="transaction.qrUrl" alt="QRIS Barcode" class="w-48 h-48 bg-white p-2 rounded-lg" />
        </div>

        <p class="text-xs text-zinc-500 mt-4">
          Status akan diperbarui secara otomatis setelah pembayaran Anda terverifikasi.
        </p>
      </div>

      <!-- Payment Confirmation Banner -->
      <div v-else-if="invoice.status === 'PAID'"
        class="p-6 bg-emerald-500/10 border-b border-emerald-500/20 text-center">
        <div
          class="w-12 h-12 bg-emerald-500/20 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 font-bold text-xl">
          <IconCheck stroke="3" />
        </div>
        <h3 class="font-bold text-emerald-950 text-base">Pembayaran Berhasil</h3>
        <p class="text-xs text-emerald-700 mt-1">Terima kasih, pesanan Anda telah lunas dan sedang diproses.</p>
      </div>

      <!-- Invoice Details Grid -->
      <div class="p-6 space-y-6">
        <div>
          <h4 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Detail Pembeli</h4>
          <div class="grid grid-cols-3 gap-4 text-xs">
            <div>
              <span class="text-muted-foreground block">Nama:</span>
              <span class="font-medium text-foreground">{{ invoice.buyerName }}</span>
            </div>
            <div>
              <span class="text-muted-foreground block">Email:</span>
              <span class="font-medium text-foreground">{{ invoice.buyerEmail }}</span>
            </div>
            <div>
              <span class="text-muted-foreground block">Telepon:</span>
              <span class="font-medium text-foreground">{{ invoice.buyerPhone }}</span>
            </div>
          </div>
        </div>

        <div class="border-t border-border pt-4">
          <h4 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Detail Pesanan</h4>
          <div v-if="product" class="flex justify-between items-center text-xs">
            <div>
              <p class="font-medium text-foreground">{{ product.name }}</p>
              <p class="text-muted-foreground">SKU: {{ product.sku }} | {{ invoice.quantity }}x @ Rp {{
                product.price.toLocaleString('id-ID') }}</p>
            </div>
            <p class="font-semibold text-foreground">
              Rp {{ (product.price * invoice.quantity).toLocaleString('id-ID') }}
            </p>
          </div>
        </div>

        <div class="border-t border-border pt-4 flex justify-between items-center">
          <span class="text-sm font-semibold text-foreground">Total Tagihan</span>
          <span class="text-lg font-bold text-foreground">
            Rp {{ invoice.amount.toLocaleString('id-ID') }}
          </span>
        </div>
      </div>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { IconCheck } from '@tabler/icons-vue';
import { paymentStatusMap } from '@/lib/utils'
import type { ApiResponse, InvoiceDetailResponse } from '~~/server/types/api';

const route = useRoute();
const uuid = route.params.uuid;

const { data: response, pending, error, refresh } = await useFetch<ApiResponse<InvoiceDetailResponse>>(`/api/invoices/${uuid}`);

const invoiceData = computed(() => response.value?.data);
const invoice = computed(() => invoiceData.value?.invoice || null);
const transaction = computed(() => invoiceData.value?.transaction || null);
const product = computed(() => invoiceData.value?.product || null);

const copied = ref(false);
const copyCode = (text: string) => {
  navigator.clipboard.writeText(text);
  copied.value = true;
  setTimeout(() => (copied.value = false), 2000);
};

let timer: ReturnType<typeof setInterval> | null = null;
onMounted(() => {
  timer = setInterval(() => {
    if (invoice.value && invoice.value.status === 'UNPAID') {
      refresh();
    } else if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }, 5000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});

useHead({
  title: invoice.value?.merchantRef || 'Invoice'
});
</script>
