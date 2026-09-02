import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { ENV } from "./_core/env";
import { InsertPaintProject, InsertProjectPhoto, InsertUser, paintProjects, projectPhotos, users } from "../drizzle/schema";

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
