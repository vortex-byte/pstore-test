<template>
  <div>
    <div class="mb-6">
      <h1 class="text-xl font-bold text-foreground">Riwayat Transaksi</h1>
      <p class="text-xs text-muted-foreground mt-0.5">Daftar seluruh transaksi dan tagihan.
      </p>
    </div>

    <div v-if="pending" class="h-64 bg-muted animate-pulse rounded-xl"></div>

    <div v-else-if="error"
      class="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg text-sm">
      {{ error.statusText || 'Gagal memuat riwayat transaksi' }}
    </div>

    <UiCard v-else class="rounded overflow-hidden p-2">
      <div class="overflow-x-auto">
        <UiTable>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead class="whitespace-nowrap min-w-[140px]">Merchant Ref</UiTableHead>
              <UiTableHead class="whitespace-nowrap min-w-[130px]">TriPay Ref</UiTableHead>
              <UiTableHead class="min-w-[180px]">Produk</UiTableHead>
              <UiTableHead class="whitespace-nowrap min-w-[110px]">Total</UiTableHead>
              <UiTableHead class="min-w-[180px]">Pembeli</UiTableHead>
              <UiTableHead class="whitespace-nowrap">Metode</UiTableHead>
              <UiTableHead class="whitespace-nowrap">Status</UiTableHead>
              <UiTableHead class="text-right whitespace-nowrap">Aksi</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="item in transactions" :key="item.transactionId">
              <UiTableCell class="font-mono font-medium text-foreground whitespace-nowrap">{{ item.merchantRef }}
              </UiTableCell>
              <UiTableCell class="font-mono text-muted-foreground whitespace-nowrap">{{ item.tripayReference || '-' }}
              </UiTableCell>
              <UiTableCell class="max-w-[220px]">
                <span class="font-medium text-foreground block break-words">{{ item.productName || 'Produk Dihapus'
                }}</span>
                <span class="text-[11px] text-muted-foreground font-mono whitespace-nowrap">{{ item.quantity }}x @ Rp {{
                  item.amount.toLocaleString('id-ID') }}</span>
              </UiTableCell>
              <UiTableCell class="font-bold text-foreground whitespace-nowrap">
                Rp {{ item.amount.toLocaleString('id-ID') }}
              </UiTableCell>
              <UiTableCell class="max-w-[220px]">
                <span class="text-foreground block font-medium break-words">{{ item.buyerName }}</span>
                <span class="text-xs text-muted-foreground block truncate" :title="item.buyerEmail">{{ item.buyerEmail
                }}</span>
                <span class="text-[11px] text-muted-foreground whitespace-nowrap">{{ item.buyerPhone }}</span>
              </UiTableCell>
              <UiTableCell class="font-mono text-foreground font-medium whitespace-nowrap">{{ item.paymentMethod }}
              </UiTableCell>
              <UiTableCell class="whitespace-nowrap">
                <UiBadge
                  :variant="item.paymentStatus === 'PAID' ? 'success' : item.paymentStatus === 'UNPAID' ? 'warning' : 'destructive'"
                  class="font-bold rounded text-xs">
                  {{ paymentStatusMap(item.paymentStatus) }}
                </UiBadge>
              </UiTableCell>
              <UiTableCell class="text-right whitespace-nowrap">
                <UiButton variant="outline" as-child>
                  <NuxtLink :to="`/invoice/${item.invoiceUuid}`" target="_blank">
                    Invoice
                  </NuxtLink>
                </UiButton>
              </UiTableCell>
            </UiTableRow>
            <UiTableEmpty v-if="transactions.length === 0" :colspan="8">
              Belum ada riwayat transaksi.
            </UiTableEmpty>
          </UiTableBody>
        </UiTable>
      </div>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { paymentStatusMap } from '@/lib/utils';
import type { ApiResponse, TransactionHistoryItem } from '~~/server/types/api';

definePageMeta({
  layout: 'admin',
  middleware: ['admin-auth'],
});

useHead({
  title: "Riwayat Transaksi"
});

const { data: response, pending, error } = await useFetch<ApiResponse<TransactionHistoryItem[]>>('/api/admin/transactions');
const transactions = computed(() => response.value?.data || []);
</script>
