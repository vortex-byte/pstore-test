import type { ModuleOptions } from 'shadcn-nuxt'

declare module '@nuxt/schema' {
  interface NuxtConfig {
    shadcn?: ModuleOptions
  }
  interface NuxtOptions {
    shadcn?: ModuleOptions
  }
}
