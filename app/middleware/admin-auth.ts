import type { ApiResponse } from '~~/server/types/api';

export default defineNuxtRouteMiddleware(async () => {
  try {
    const headers = useRequestHeaders(['cookie']);
    const res = await $fetch<ApiResponse>('/api/admin/me', {
      headers,
    });

    if (!res.success) {
      return navigateTo('/');
    }
  } catch {
    return navigateTo('/');
  }
});
