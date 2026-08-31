<template>
  <div class="min-h-screen bg-zinc-50 text-zinc-900 font-sans flex flex-col antialiased">
    <header class="border-b border-zinc-200 bg-white sticky top-0 z-30">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <NuxtLink to="/" class="flex items-center gap-2 font-semibold text-lg tracking-tight">
          <span>Tokoku</span>
        </NuxtLink>
        <nav class="flex items-center gap-4 text-sm font-medium">
          <NuxtLink to="/admin/login"
            class="flex flex-row items-center gap-1 text-zinc-400 hover:text-zinc-600 transition text-sm">
            <IconUserFilled :size="16" />
            Login
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
      <slot />
    </main>

    <footer class="border-t border-zinc-200 bg-white py-6">
      <div class="max-w-6xl mx-auto px-4 text-center text-xs text-zinc-500">
        &copy; {{ new Date().getFullYear() }} Tokoku.
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { IconUserFilled } from '@tabler/icons-vue';

useHead({
  titleTemplate: "%s | Tokoku"
});
</script>