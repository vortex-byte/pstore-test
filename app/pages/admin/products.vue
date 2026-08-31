<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-foreground">Manajemen Produk</h1>
        <p class="text-xs text-muted-foreground mt-0.5">Tambah, ubah, dan hapus katalog produk toko Anda.</p>
      </div>
      <UiButton @click="openAddModal">
        + Produk Baru
      </UiButton>
    </div>

    <div v-if="pending" class="h-64 bg-muted animate-pulse rounded-xl"></div>

    <div v-else-if="error"
      class="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg text-sm">
      {{ error.statusText || 'Gagal memuat daftar produk' }}
    </div>

    <UiCard v-else class="overflow-hidden px-2">
      <UiTable>
        <UiTableHeader>
          <UiTableRow>
            <UiTableHead>ID</UiTableHead>
            <UiTableHead>SKU</UiTableHead>
            <UiTableHead>Nama Produk</UiTableHead>
            <UiTableHead>Harga</UiTableHead>
            <UiTableHead class="text-right">Aksi</UiTableHead>
          </UiTableRow>
        </UiTableHeader>
        <UiTableBody>
          <UiTableRow v-for="product in products" :key="product.id">
            <UiTableCell class="font-mono text-muted-foreground">#{{ product.id }}</UiTableCell>
            <UiTableCell class="font-mono font-medium text-foreground">{{ product.sku }}</UiTableCell>
            <UiTableCell class="font-semibold text-foreground">{{ product.name }}</UiTableCell>
            <UiTableCell class="font-semibold text-foreground">
              Rp {{ product.price.toLocaleString('id-ID') }}
            </UiTableCell>
            <UiTableCell class="text-right space-x-2">
              <UiButton variant="outline" size="sm" @click="openEditModal(product)">
                Ubah
              </UiButton>
              <UiButton variant="destructive" size="sm" @click="deleteProduct(product.id)">
                Hapus
              </UiButton>
            </UiTableCell>
          </UiTableRow>
          <UiTableEmpty v-if="products.length === 0" :colspan="5">
            Belum ada produk terdaftar.
          </UiTableEmpty>
        </UiTableBody>
      </UiTable>
    </UiCard>

    <!-- Product Dialog (Add/Edit) -->
    <UiDialog :open="isModalOpen" @update:open="(val) => !val && (isModalOpen = false)">
      <UiDialogContent class="sm:max-w-xl">
        <UiDialogHeader>
          <UiDialogTitle>{{ isEditMode ? 'Ubah Produk' : 'Tambah Produk Baru' }}</UiDialogTitle>
          <UiDialogDescription>
            Isi detail produk secara lengkap.
          </UiDialogDescription>
        </UiDialogHeader>

        <form @submit.prevent="saveProduct" class="space-y-3">
          <div class="space-y-1">
            <UiLabel for="sku">SKU *</UiLabel>
            <UiInput id="sku" v-model="form.sku" required placeholder="P-001" />
          </div>

          <div class="space-y-1">
            <UiLabel for="name">Nama Produk *</UiLabel>
            <UiInput id="name" v-model="form.name" required placeholder="Nama barang / jasa" />
          </div>

          <div class="space-y-1">
            <UiLabel for="price">Harga *</UiLabel>
            <UiInput id="price" v-model.number="form.price" type="number" required placeholder="100000" />
          </div>

          <div class="space-y-1">
            <UiLabel for="imageUrl">URL Gambar</UiLabel>
            <UiInput id="imageUrl" v-model="form.imageUrl" type="url" placeholder="https://example.com/image.jpg" />
          </div>

          <div class="space-y-1">
            <UiLabel for="description">Deskripsi Produk</UiLabel>
            <textarea id="description" v-model="form.description" rows="3" placeholder="Penjelasan produk..."
              class="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"></textarea>
          </div>

          <div v-if="modalError" class="p-2.5 bg-destructive/10 text-destructive rounded text-sm">
            {{ modalError }}
          </div>

          <UiDialogFooter class="pt-2">
            <UiButton type="button" variant="outline" @click="isModalOpen = false">
              Batal
            </UiButton>
            <UiButton type="submit" :disabled="submitting">
              {{ submitting ? 'Menyimpan...' : 'Simpan' }}
            </UiButton>
          </UiDialogFooter>
        </form>
      </UiDialogContent>
    </UiDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Product } from '~~/server/database/schema';
import type { ApiResponse } from '~~/server/types/api';

definePageMeta({
  layout: 'admin',
  middleware: ['admin-auth'],
});

useHead({
  title: "Manajemen Produk"
});

const { data: response, pending, error, refresh } = await useFetch<ApiResponse<Product[]>>('/api/admin/products');
const products = computed(() => response.value?.data || []);

const isModalOpen = ref(false);
const isEditMode = ref(false);
const editingId = ref<number | null>(null);
const submitting = ref(false);
const modalError = ref('');

const form = ref({
  sku: '',
  name: '',
  price: 0,
  imageUrl: '',
  description: '',
});

const openAddModal = () => {
  isEditMode.value = false;
  editingId.value = null;
  form.value = { sku: '', name: '', price: 0, imageUrl: '', description: '' };
  modalError.value = '';
  isModalOpen.value = true;
};

const openEditModal = (product: Product) => {
  isEditMode.value = true;
  editingId.value = product.id;
  form.value = {
    sku: product.sku,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl || '',
    description: product.description || '',
  };
  modalError.value = '';
  isModalOpen.value = true;
};

const saveProduct = async () => {
  submitting.value = true;
  modalError.value = '';
  try {
    const url = isEditMode.value ? `/api/admin/products/${editingId.value}` : '/api/admin/products';
    const method = isEditMode.value ? 'PUT' : 'POST';

    const res = await $fetch<ApiResponse<Product>>(url, {
      method,
      body: form.value,
    });

    if (res.success) {
      isModalOpen.value = false;
      refresh();
    }
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string } };
    modalError.value = fetchErr.data?.statusMessage || 'Gagal menyimpan produk';
  } finally {
    submitting.value = false;
  }
};

const deleteProduct = async (id: number) => {
  if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) return;
  try {
    await $fetch<ApiResponse<null>>(`/api/admin/products/${id}`, { method: 'DELETE' });
    refresh();
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string } };
    alert(fetchErr.data?.statusMessage || 'Gagal menghapus produk');
  }
};
</script>
