import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { ENV } from "./_core/env";
import { InsertPaintProduct, InsertPaintProject, InsertProjectPhoto, InsertUser, paintProductPrices, paintProducts, paintProjects, projectPhotos, users } from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  (['name', 'email', 'loginMethod'] as const).forEach(field => {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  });
  values.lastSignedIn = user.lastSignedIn ?? new Date();
  updateSet.lastSignedIn = values.lastSignedIn;
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listPaintProjects() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paintProjects).orderBy(desc(paintProjects.updatedAt));
}

export async function getPaintProject(publicId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(paintProjects).where(eq(paintProjects.publicId, publicId)).limit(1);
  return result[0];
}

export async function createPaintProject(project: InsertPaintProject) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.insert(paintProjects).values(project);
  return getPaintProject(project.publicId);
}

export async function updatePaintProject(publicId: string, patch: Partial<InsertPaintProject>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.update(paintProjects).set({ ...patch, updatedAt: new Date() }).where(eq(paintProjects.publicId, publicId));
  return getPaintProject(publicId);
}

export async function deletePaintProject(publicId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.delete(projectPhotos).where(eq(projectPhotos.projectPublicId, publicId));
  await db.delete(paintProjects).where(eq(paintProjects.publicId, publicId));
  return { success: true } as const;
}

export async function listProjectPhotos(projectPublicId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(projectPhotos).where(eq(projectPhotos.projectPublicId, projectPublicId)).orderBy(desc(projectPhotos.createdAt));
}

export async function addProjectPhoto(photo: InsertProjectPhoto) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.insert(projectPhotos).values(photo);
  return listProjectPhotos(photo.projectPublicId);
}

export async function updateProjectPhotoMask(input: { projectPublicId: string; fileUrl: string; maskJson: string; maskConfidence: number; targetSurface: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.update(projectPhotos).set({ maskJson: input.maskJson, maskConfidence: input.maskConfidence, targetSurface: input.targetSurface }).where(and(eq(projectPhotos.projectPublicId, input.projectPublicId), eq(projectPhotos.fileUrl, input.fileUrl)));
  return listProjectPhotos(input.projectPublicId);
}

export async function listPaintProducts(region: string) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(paintProducts).where(eq(paintProducts.active, 1));
  const prices = await db.select().from(paintProductPrices).where(eq(paintProductPrices.region, region));
  return rows.map(product => ({ ...product, sizes: JSON.parse(product.sizes) as number[], pricePerLitre: prices.find(price => price.productId === product.productId)?.pricePerLitre ?? 0, region }));
}

export async function upsertPaintProduct(product: InsertPaintProduct, regionalPrices: Array<{ region: string; pricePerLitre: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.insert(paintProducts).values(product).onDuplicateKeyUpdate({ set: { name: product.name, type: product.type, coverage: product.coverage, sizes: product.sizes, active: product.active, updatedAt: new Date() } });
  for (const price of regionalPrices) {
    await db.delete(paintProductPrices).where(and(eq(paintProductPrices.productId, product.productId), eq(paintProductPrices.region, price.region)));
    await db.insert(paintProductPrices).values({ productId: product.productId, region: price.region, pricePerLitre: price.pricePerLitre, currency: "IDR" });
  }
  return listPaintProducts(regionalPrices[0]?.region || "Jabodetabek");
}

export async function bulkUpsertPaintProducts(products: Array<{ productId: string; name: string; type: string; coverage: number; sizes: number[]; prices: Array<{ region: string; pricePerLitre: number }> }>) {
  for (const product of products) await upsertPaintProduct({ productId: product.productId, name: product.name, type: product.type, coverage: product.coverage, sizes: JSON.stringify(product.sizes), active: 1 }, product.prices);
  return { imported: products.length };
}

export async function deletePaintProduct(productId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.update(paintProducts).set({ active: 0, updatedAt: new Date() }).where(eq(paintProducts.productId, productId));
  return { success: true } as const;
}
