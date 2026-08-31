<template>
  <UiDialog :open="isOpen" @update:open="(val: boolean) => !val && $emit('close')">
    <UiDialogContent class="sm:max-w-lg">
      <UiDialogHeader>
        <UiDialogTitle>Pembayaran Produk</UiDialogTitle>
        <UiDialogDescription>
          Isi informasi dan pilih metode pembayaran untuk melanjutkan.
        </UiDialogDescription>
      </UiDialogHeader>

      <div v-if="product"
        class="bg-muted p-4 rounded-lg border border-border mb-2 flex justify-between items-center text-sm">
        <div>
          <p class="font-medium text-foreground">{{ product.name }}</p>
        </div>
        <div class="text-right">
          <p class="font-semibold text-foreground">Rp {{ (product.price * quantity).toLocaleString('id-ID') }}</p>
          <p class="text-xs text-muted-foreground">{{ quantity }}x @ Rp {{ product.price.toLocaleString('id-ID') }}</p>
        </div>
      </div>

      <form @submit.prevent="handleCheckout" class="space-y-4">
        <div class="space-y-1.5">
          <UiLabel for="buyerName">Nama Anda *</UiLabel>
          <UiInput
            id="buyerName"
            v-model="form.buyerName"
            type="text"
            required
            :disabled="submitting"
            placeholder="Nama Lengkap"
          />
        </div>

        <div class="space-y-1.5">
          <UiLabel for="buyerEmail">Email Anda *</UiLabel>
          <UiInput
            id="buyerEmail"
            v-model="form.buyerEmail"
            type="email"
            required
            :disabled="submitting"
            placeholder="nama@email.com"
          />
        </div>

        <div class="space-y-1.5">
          <UiLabel for="buyerPhone">Nomor HP *</UiLabel>
          <UiInput
            id="buyerPhone"
            v-model="form.buyerPhone"
            type="tel"
            required
            :disabled="submitting"
            placeholder="08123456789"
          />
        </div>

        <div class="space-y-1.5">
          <UiLabel>Pilih Metode Pembayaran *</UiLabel>
          <div v-if="loadingChannels" class="py-4 text-center text-xs text-muted-foreground">Memuat metode pembayaran...
          </div>
          <div v-else class="space-y-2 max-h-48 overflow-y-auto px-1">
            <label v-for="channel in channels" :key="channel.code" :class="[
              'flex items-center justify-between p-3 border rounded-lg text-xs transition',
              submitting ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
              form.paymentMethod === channel.code ? 'border-primary bg-accent ring-1 ring-primary' : 'border-border hover:border-muted-foreground/30'
            ]">
              <div class="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  :value="channel.code"
                  v-model="form.paymentMethod"
                  :disabled="submitting"
                  class="text-primary focus:ring-primary"
                />
                <img v-if="channel.icon_url" :src="channel.icon_url" :alt="channel.name" class="h-5 object-contain" />
                <span class="font-medium text-foreground">{{ channel.name }}</span>
              </div>
              <span class="text-muted-foreground text-[11px]">{{ channel.fee_customer?.flat ? `+Rp ${channel.fee_customer.flat}` : '' }}</span>
            </label>
          </div>
        </div>

        <div v-if="errorMessage"
          class="p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-xs">
          {{ errorMessage }}
        </div>

        <UiDialogFooter>
          <UiButton size="lg" type="submit" :disabled="submitting || !form.paymentMethod" class="w-full">
            {{ submitting ? 'Memproses Pesanan...' : 'Bayar Sekarang' }}
          </UiButton>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { uuidv7 } from 'uuidv7';
import type { Product } from '~~/server/database/schema';
import type { ApiResponse, TripayPaymentChannel, CheckoutResult } from '~~/server/types/api';

const props = defineProps<{
  isOpen: boolean;
  product: Product | null;
  quantity?: number;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const quantity = props.quantity || 1;
const channels = ref<TripayPaymentChannel[]>([]);
const loadingChannels = ref(false);
const submitting = ref(false);
const errorMessage = ref('');
const idempotencyKey = ref<string>('');

const form = ref({
  buyerName: '',
  buyerEmail: '',
  buyerPhone: '',
  paymentMethod: '',
});

const fetchChannels = async () => {
  loadingChannels.value = true;
  try {
    const res = await $fetch<ApiResponse<TripayPaymentChannel[]>>('/api/tripay/channels');
    if (res.success && res.data) {
      channels.value = res.data.filter((c) => c.active);
      if (channels.value.length > 0 && channels.value[0]) {
        form.value.paymentMethod = channels.value[0].code;
      }
    }
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string } };
    errorMessage.value = fetchErr.data?.statusMessage || 'Gagal memuat metode pembayaran';
  } finally {
    loadingChannels.value = false;
  }
};

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    idempotencyKey.value = uuidv7();
    if (channels.value.length === 0) {
      fetchChannels();
    }
  }
});

onMounted(() => {
  if (props.isOpen) {
    idempotencyKey.value = uuidv7();
    fetchChannels();
  }
});

const handleCheckout = async () => {
  if (!props.product || submitting.value) return;

  submitting.value = true;
  errorMessage.value = '';

  if (!idempotencyKey.value) {
    idempotencyKey.value = uuidv7();
  }

  try {
    const res = await $fetch<ApiResponse<CheckoutResult>>('/api/checkout', {
      method: 'POST',
      headers: {
        'X-Idempotency-Key': idempotencyKey.value,
      },
      body: {
        productId: props.product.id,
        quantity,
        paymentMethod: form.value.paymentMethod,
        buyerName: form.value.buyerName,
        buyerEmail: form.value.buyerEmail,
        buyerPhone: form.value.buyerPhone,
      },
    });

    if (res.success && res.data?.uuid) {
      navigateTo(`/invoice/${res.data.uuid}`);
    }
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string } };
    errorMessage.value = fetchErr.data?.statusMessage || 'Gagal memproses pesanan';
    // Generate a fresh key if user explicitly fails and wants to retry
    idempotencyKey.value = uuidv7();
  } finally {
    submitting.value = false;
  }
};
</script>
