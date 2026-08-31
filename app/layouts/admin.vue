<template>
  <div class="min-h-screen bg-zinc-100 text-zinc-900 font-sans flex flex-col antialiased">
    <header class="bg-zinc-900 text-white border-b border-zinc-800">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-6">
          <NuxtLink to="/admin/products" class="font-bold text-base tracking-tight text-white flex items-center gap-2">
            Tokoku Panel
          </NuxtLink>
          <nav class="flex items-center gap-4 text-sm font-medium text-zinc-400">
            <NuxtLink to="/admin/products" active-class="text-white font-medium">Produk</NuxtLink>
            <NuxtLink to="/admin/transactions" active-class="text-white font-medium">Transaksi</NuxtLink>
          </nav>
        </div>
        <div class="flex items-center gap-4">
          <NuxtLink to="/" target="_blank" class="text-sm text-zinc-400 hover:text-white transition">Lihat Toko
          </NuxtLink>
          <button @click="logout" class="text-sm text-red-400 hover:text-red-300 font-medium">Keluar</button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import type { ApiResponse } from '~~/server/types/api';

useHead({
  titleTemplate: "%s | Tokoku"
});

const logout = async () => {
  try {
    await $fetch<ApiResponse>('/api/admin/logout', { method: 'POST' });
  } catch {
  } finally {
    await navigateTo('/admin/login');
  }
};
</script>
