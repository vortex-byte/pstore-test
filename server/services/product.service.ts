import { productRepository } from '../repositories/product.repository';
import { cacheService } from './cache.service';
import type { Product, NewProduct } from '../database/schema';

const PRODUCTS_ALL_CACHE_KEY = 'cache:products:all';
const PRODUCT_DETAIL_CACHE_KEY_PREFIX = 'cache:products:detail:';
const CACHE_TTL_SECONDS = 300;

export class ProductService {
  async getAllProducts(): Promise<Product[]> {
    return await cacheService.getOrFetch<Product[]>(
      PRODUCTS_ALL_CACHE_KEY,
      CACHE_TTL_SECONDS,
      async () => await productRepository.findAll()
    );
  }

  async getProductById(id: number): Promise<Product> {
    const cacheKey = `${PRODUCT_DETAIL_CACHE_KEY_PREFIX}${id}`;
    return await cacheService.getOrFetch<Product>(
      cacheKey,
      CACHE_TTL_SECONDS,
      async () => {
        const product = await productRepository.findById(id);
        if (!product) {
          throw new Error('Produk tidak ditemukan');
        }
        return product;
      }
    );
  }

  async createProduct(data: NewProduct): Promise<Product> {
    const existing = await productRepository.findBySku(data.sku);
    if (existing) {
      throw new Error('SKU produk sudah digunakan');
    }
    const created = await productRepository.create(data);
    await this.invalidateProductCache(created.id);
    return created;
  }

  async updateProduct(id: number, data: Partial<NewProduct>): Promise<Product> {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new Error('Produk tidak ditemukan');
    }
    if (data.sku && data.sku !== existing.sku) {
      const skuCheck = await productRepository.findBySku(data.sku);
      if (skuCheck) {
        throw new Error('SKU produk sudah digunakan');
      }
    }
    const updated = await productRepository.update(id, data);
    if (!updated) throw new Error('Gagal memperbarui produk');
    await this.invalidateProductCache(id);
    return updated;
  }

  async deleteProduct(id: number): Promise<boolean> {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new Error('Produk tidak ditemukan');
    }
    const deleted = await productRepository.delete(id);
    if (deleted) {
      await this.invalidateProductCache(id);
    }
    return deleted;
  }

  private async invalidateProductCache(id: number): Promise<void> {
    await cacheService.deleteKey(PRODUCTS_ALL_CACHE_KEY);
    await cacheService.deleteKey(`${PRODUCT_DETAIL_CACHE_KEY_PREFIX}${id}`);
  }
}

export const productService = new ProductService();
