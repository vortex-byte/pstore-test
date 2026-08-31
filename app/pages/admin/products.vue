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

    <UiCard v-else class="rounded overflow-hidden p-2">
      <div class="overflow-x-auto">
        <UiTable>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead class="w-16 whitespace-nowrap">ID</UiTableHead>
              <UiTableHead class="w-32 whitespace-nowrap">SKU</UiTableHead>
              <UiTableHead class="min-w-[200px]">Nama Produk</UiTableHead>
              <UiTableHead class="w-36 whitespace-nowrap">Harga</UiTableHead>
              <UiTableHead class="text-right w-36 whitespace-nowrap">Aksi</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="product in products" :key="product.id">
              <UiTableCell class="font-mono text-muted-foreground whitespace-nowrap">#{{ product.id }}</UiTableCell>
              <UiTableCell class="font-mono font-medium text-foreground max-w-[150px] truncate" :title="product.sku">
                {{ product.sku }}
              </UiTableCell>
              <UiTableCell class="font-semibold text-foreground max-w-[300px] break-words">
                {{ product.name }}
              </UiTableCell>
              <UiTableCell class="font-semibold text-foreground whitespace-nowrap">
                Rp {{ product.price.toLocaleString('id-ID') }}
              </UiTableCell>
              <UiTableCell class="text-right space-x-2 whitespace-nowrap">
                <UiButton variant="outline" size="sm" @click="openEditModal(product)">
                  Ubah
                </UiButton>
                <UiButton variant="destructive" size="sm" @click="promptDeleteProduct(product.id)">
                  Hapus
                </UiButton>
              </UiTableCell>
            </UiTableRow>
            <UiTableEmpty v-if="products.length === 0" :colspan="5">
              Belum ada produk terdaftar.
            </UiTableEmpty>
          </UiTableBody>
        </UiTable>
      </div>
    </UiCard>

    <!-- Delete Confirmation Dialog -->
    <UiDialog :open="isDeleteModalOpen" @update:open="(val) => !val && (isDeleteModalOpen = false)">
      <UiDialogContent class="sm:max-w-md">
        <UiDialogHeader>
          <UiDialogTitle>Konfirmasi Hapus</UiDialogTitle>
          <UiDialogDescription>
            Apakah Anda yakin ingin menghapus produk ini? Tindakan ini tidak dapat dibatalkan.
          </UiDialogDescription>
        </UiDialogHeader>
        <div v-if="deleteError" class="p-2.5 bg-destructive/10 text-destructive rounded text-sm">
          {{ deleteError }}
        </div>
        <UiDialogFooter class="pt-2">
          <UiButton type="button" variant="outline" @click="isDeleteModalOpen = false">
            Batal
          </UiButton>

          <UiButton variant="destructive" :disabled="deleting" @click="confirmDeleteProduct">
            {{ deleting ? 'Menghapus...' : 'Ya, Hapus' }}
          </UiButton>
        </UiDialogFooter>
      </UiDialogContent>
    </UiDialog>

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

const isDeleteModalOpen = ref(false);
const deletingId = ref<number | null>(null);
const deleting = ref(false);
const deleteError = ref('');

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

const promptDeleteProduct = (id: number) => {
  deletingId.value = id;
  deleteError.value = '';
  isDeleteModalOpen.value = true;
};

const confirmDeleteProduct = async () => {
  if (!deletingId.value) return;
  deleting.value = true;
  deleteError.value = '';
  try {
    await $fetch<ApiResponse<null>>(`/api/admin/products/${deletingId.value}`, { method: 'DELETE' });
    isDeleteModalOpen.value = false;
    refresh();
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string } };
    deleteError.value = fetchErr.data?.statusMessage || 'Gagal menghapus produk';
  } finally {
    deleting.value = false;
  }
};
</script>
