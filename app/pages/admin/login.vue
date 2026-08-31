<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
    <UiCard class="bg-zinc-900 border-zinc-800 p-8 max-w-sm w-full shadow-2xl text-zinc-100">
      <div class="text-center mb-3">
        <h1 class="text-xl font-bold tracking-tight text-white">Login</h1>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div class="space-y-1.5">
          <UiLabel for="email" class="text-zinc-300">Email</UiLabel>
          <UiInput id="email" v-model="form.email" type="email" required placeholder="admin@store.com"
            class="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500" />
        </div>

        <div class="space-y-1.5">
          <UiLabel for="password" class="text-zinc-300">Password</UiLabel>
          <UiInput id="password" v-model="form.password" type="password" required placeholder="••••••••"
            class="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500" />
        </div>

        <div v-if="errorMessage" class="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-lg text-xs">
          {{ errorMessage }}
        </div>

        <UiButton type="submit" :disabled="loading" size="lg" class="w-full font-semibold">
          {{ loading ? 'Authenticate...' : 'Login' }}
        </UiButton>
      </form>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { ApiResponse } from '~~/server/types/api';

definePageMeta({
  layout: false,
  middleware: ['only-guest'],
});

const form = ref({
  email: '',
  password: '',
});

const loading = ref(false);
const errorMessage = ref('');

console.log('login page');

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const res = await $fetch<ApiResponse<{ token: string }>>('/api/admin/login', {
      method: 'POST',
      body: form.value,
    });

    if (res.success) {
      navigateTo('/admin/products');
    }
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string } };
    errorMessage.value = fetchErr.data?.statusMessage || 'Login gagal, periksa email & password';
  } finally {
    loading.value = false;
  }
};
</script>
