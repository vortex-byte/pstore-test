<template>
  <div class="max-w-4xl mx-auto">
    <div v-if="pending" class="h-96 bg-muted animate-pulse rounded-xl"></div>

    <div v-else-if="error"
      class="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg text-sm">
      {{ error.statusText || 'Gagal memuat detail produk' }}
    </div>

    <UiCard v-else-if="product" class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div
        class="h-72 sm:h-80 bg-muted rounded-xl flex items-center justify-center text-muted-foreground overflow-hidden">
        <img v-if="product.imageUrl" :src="product.imageUrl" :alt="product.name" class="w-full h-full object-cover" />
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-20 h-20" fill="none" viewBox="0 0 24 24"
          stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </div>

      <div class="flex flex-col justify-between">
        <div>
          <h1 class="text-2xl font-bold text-foreground mb-2">{{ product.name }}</h1>
          <p class="text-xl font-semibold text-foreground mb-6">
            Rp {{ product.price.toLocaleString('id-ID') }}
          </p>

          <div class="border-t border-b border-border py-4 mb-6">
            <h4 class="text-xs font-semibold text-muted-foreground mb-2">Deskripsi Produk</h4>
            <p class="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">
              {{ product.description || 'Tidak ada deskripsi detail untuk produk ini.' }}
            </p>
          </div>

          <div class="flex items-center gap-4 mb-6">
            <UiLabel class="text-xs">Jumlah:</UiLabel>
            <div class="flex items-center border border-border rounded-lg">
              <UiButton variant="ghost" size="icon-sm" @click="quantity > 1 ? quantity-- : null" class="rounded-r-none">
                -
              </UiButton>
              <span class="px-4 py-1 text-sm font-semibold text-foreground border-x border-border">
                {{ quantity }}
              </span>
              <UiButton variant="ghost" size="icon-sm" @click="quantity++" class="rounded-l-none">
                +
              </UiButton>
            </div>
          </div>
        </div>

        <UiButton size="lg" @click="isCheckoutOpen = true" class="w-full flex items-center justify-center gap-2">
          Beli Sekarang
        </UiButton>
      </div>
    </UiCard>

    <CheckoutModal v-if="product" :isOpen="isCheckoutOpen" :product="product" :quantity="quantity"
      @close="isCheckoutOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Product } from '~~/server/database/schema';
import type { ApiResponse } from '~~/server/types/api';

const route = useRoute();
const id = route.params.id;

const { data: response, pending, error } = await useFetch<ApiResponse<Product>>(`/api/products/${id}`);
const product = computed(() => response.value?.data || null);

const quantity = ref(1);
const isCheckoutOpen = ref(false);

useHead({
  title: product.value?.name
});
</script>
