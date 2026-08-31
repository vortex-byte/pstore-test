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

    <UiCard v-else class="overflow-hidden px-2">
      <UiTable>
        <UiTableHeader>
          <UiTableRow>
            <UiTableHead>Merchant Ref</UiTableHead>
            <UiTableHead>TriPay Ref</UiTableHead>
            <UiTableHead>Produk</UiTableHead>
            <UiTableHead>Total</UiTableHead>
            <UiTableHead>Pembeli</UiTableHead>
            <UiTableHead>Metode</UiTableHead>
            <UiTableHead>Status</UiTableHead>
            <UiTableHead class="text-right">Aksi</UiTableHead>
          </UiTableRow>
        </UiTableHeader>
        <UiTableBody>
          <UiTableRow v-for="item in transactions" :key="item.transactionId">
            <UiTableCell class="font-mono font-medium text-foreground">{{ item.merchantRef }}</UiTableCell>
            <UiTableCell class="font-mono text-muted-foreground">{{ item.tripayReference || '-' }}</UiTableCell>
            <UiTableCell>
              <span class="font-medium text-foreground block">{{ item.productName || 'Produk Dihapus' }}</span>
              <span class="text-[11px] text-muted-foreground font-mono">{{ item.quantity }}x @ Rp {{
                item.amount.toLocaleString('id-ID') }}</span>
            </UiTableCell>
            <UiTableCell class="font-bold text-foreground">
              Rp {{ item.amount.toLocaleString('id-ID') }}
            </UiTableCell>
            <UiTableCell>
              <span class="text-foreground block font-medium">{{ item.buyerEmail }}</span>
              <span class="text-[11px] text-muted-foreground">{{ item.buyerPhone }}</span>
            </UiTableCell>
            <UiTableCell class="font-mono text-foreground font-medium">{{ item.paymentMethod }}</UiTableCell>
            <UiTableCell>
              <UiBadge
                :variant="item.paymentStatus === 'PAID' ? 'success' : item.paymentStatus === 'UNPAID' ? 'warning' : 'destructive'"
                class="font-bold rounded text-xs">
                {{ paymentStatusMap(item.paymentStatus) }}
              </UiBadge>
            </UiTableCell>
            <UiTableCell class="text-right">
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
