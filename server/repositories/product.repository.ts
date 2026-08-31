import { eq } from 'drizzle-orm';
import { db } from '../database/client';
import { products, type Product, type NewProduct } from '../database/schema';

export class ProductRepository {
  async findAll(): Promise<Product[]> {
    return await db.select().from(products).orderBy(products.id);
  }

  async findById(id: number): Promise<Product | undefined> {
    const results = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return results[0];
  }

  async findBySku(sku: string): Promise<Product | undefined> {
    const results = await db.select().from(products).where(eq(products.sku, sku)).limit(1);
    return results[0];
  }

  async create(data: NewProduct): Promise<Product> {
    const [result] = await db.insert(products).values(data);
    const createdProduct = await this.findById(result.insertId);
    if (!createdProduct) throw new Error('Failed to create product');
    return createdProduct;
  }

  async update(id: number, data: Partial<NewProduct>): Promise<Product | undefined> {
    await db.update(products).set(data).where(eq(products.id, id));
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const [result] = await db.delete(products).where(eq(products.id, id));
    return result.affectedRows > 0;
  }
}

export const productRepository = new ProductRepository();
