<template>
  <div>
    <div class="mb-8">
      <h1 class="text-2xl font-bold tracking-tight text-foreground">Produk</h1>
    </div>

    <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      <div v-for="i in 6" :key="i" class="h-64 bg-muted animate-pulse rounded-xl"></div>
    </div>

    <div v-else-if="error"
      class="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg text-sm">
      Gagal memuat produk: {{ error.statusText || error.message }}
    </div>

    <div v-else-if="products && products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      <NuxtLink :to="`/product/${product.id}`" v-for="product in products" :key="product.id">
        <UiCard class="flex flex-col justify-between overflow-hidden hover:shadow-md transition">
          <UiCardHeader class="p-5 pb-3">
            <div
              class="h-60 bg-muted rounded-lg mb-3 flex items-center justify-center text-muted-foreground overflow-hidden">
              <img v-if="product.imageUrl" :src="product.imageUrl" :alt="product.name"
                class="w-full h-full object-cover" />
              <IconBox v-else stroke={2} :size="56" />

            </div>
            <UiCardTitle class="text-base line-clamp-1">
              {{ product.name }}
            </UiCardTitle>
            <UiCardDescription class="line-clamp-2 text-xs">
              {{ product.description || 'Tidak ada deskripsi produk' }}
            </UiCardDescription>
          </UiCardHeader>

          <UiCardFooter class="p-5 pt-3 border-t border-border flex items-center justify-between">
            <div>
              <span class="text-xs text-muted-foreground block">Harga</span>
              <span class="font-bold text-foreground text-sm">
                Rp {{ product.price.toLocaleString('id-ID') }}
              </span>
            </div>
            <UiButton>Lihat Produk</UiButton>
          </UiCardFooter>
        </UiCard>
      </NuxtLink>
    </div>

    <div v-else class="text-center py-16 bg-card border border-border rounded-xl">
      <p class="text-muted-foreground text-sm">Belum ada produk yang tersedia saat ini.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Product } from '~~/server/database/schema';
import type { ApiResponse } from '~~/server/types/api';
import { IconBox } from '@tabler/icons-vue';

useHead({
  title: "Katalog Produk"
});

const { data: response, pending, error } = await useFetch<ApiResponse<Product[]>>('/api/products');
const products = computed(() => response.value?.data || []);
</script>
