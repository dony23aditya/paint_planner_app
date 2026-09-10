import { int, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: varchar("role", { length: 16 }).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const paintProjects = mysqlTable("paint_projects", {
  id: int("id").autoincrement().primaryKey(),
  publicId: varchar("publicId", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  projectType: varchar("projectType", { length: 32 }).notNull().default("indoor"),
  calculatorInputs: text("calculatorInputs").notNull(),
  selectedColors: text("selectedColors").notNull(),
  shoppingList: text("shoppingList").notNull(),
  quotationItems: text("quotationItems").notNull(),
  quotationMeta: text("quotationMeta"),
  totals: text("totals").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const projectPhotos = mysqlTable("project_photos", {
  id: int("id").autoincrement().primaryKey(),
  projectPublicId: varchar("projectPublicId", { length: 64 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  mimeType: varchar("mimeType", { length: 120 }).notNull(),
  targetSurface: varchar("targetSurface", { length: 32 }).default("wall").notNull(),
  maskJson: text("maskJson"),
  maskConfidence: int("maskConfidence"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const paintProducts = mysqlTable("paint_products", {
  id: int("id").autoincrement().primaryKey(),
  productId: varchar("productId", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  type: varchar("type", { length: 64 }).notNull(),
  coverage: int("coverage").notNull(),
  sizes: text("sizes").notNull(),
  active: int("active").notNull().default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const paintProductPrices = mysqlTable("paint_product_prices", {
  id: int("id").autoincrement().primaryKey(),
  productId: varchar("productId", { length: 80 }).notNull(),
  region: varchar("region", { length: 80 }).notNull(),
  pricePerLitre: int("pricePerLitre").notNull(),
  currency: varchar("currency", { length: 8 }).notNull().default("IDR"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ productRegion: uniqueIndex("paint_product_prices_product_region").on(table.productId, table.region) }));

export const taxRegions = mysqlTable("tax_regions", {
  id: int("id").autoincrement().primaryKey(),
  region: varchar("region", { length: 80 }).notNull().unique(),
  taxRate: int("taxRate").notNull().default(0),
  currency: varchar("currency", { length: 8 }).notNull().default("IDR"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const quotationRevisions = mysqlTable("quotation_revisions", {
  id: int("id").autoincrement().primaryKey(),
  projectPublicId: varchar("projectPublicId", { length: 64 }).notNull(),
  revisionNumber: int("revisionNumber").notNull(),
  snapshotJson: text("snapshotJson").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({ projectRevision: uniqueIndex("quotation_revisions_project_revision").on(table.projectPublicId, table.revisionNumber) }));

export const photoUploadSessions = mysqlTable("photo_upload_sessions", {
  id: int("id").autoincrement().primaryKey(),
  uploadId: varchar("uploadId", { length: 96 }).notNull().unique(),
  projectPublicId: varchar("projectPublicId", { length: 64 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  mimeType: varchar("mimeType", { length: 120 }).notNull(),
  totalChunks: int("totalChunks").notNull(),
  receivedChunks: int("receivedChunks").notNull().default(0),
  status: varchar("status", { length: 24 }).notNull().default("uploading"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const photoUploadChunks = mysqlTable("photo_upload_chunks", {
  id: int("id").autoincrement().primaryKey(),
  uploadId: varchar("uploadId", { length: 96 }).notNull(),
  chunkIndex: int("chunkIndex").notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  byteSize: int("byteSize").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({ uploadChunk: uniqueIndex("photo_upload_chunks_upload_chunk").on(table.uploadId, table.chunkIndex) }));

export type PaintProject = typeof paintProjects.$inferSelect;
export type InsertPaintProject = typeof paintProjects.$inferInsert;
export type ProjectPhoto = typeof projectPhotos.$inferSelect;
export type InsertProjectPhoto = typeof projectPhotos.$inferInsert;
export type PaintProduct = typeof paintProducts.$inferSelect;
export type InsertPaintProduct = typeof paintProducts.$inferInsert;
export type PaintProductPrice = typeof paintProductPrices.$inferSelect;
export type InsertPaintProductPrice = typeof paintProductPrices.$inferInsert;
export type TaxRegion = typeof taxRegions.$inferSelect;
export type InsertTaxRegion = typeof taxRegions.$inferInsert;
export type QuotationRevision = typeof quotationRevisions.$inferSelect;
export type InsertQuotationRevision = typeof quotationRevisions.$inferInsert;
export type PhotoUploadSession = typeof photoUploadSessions.$inferSelect;
export type PhotoUploadChunk = typeof photoUploadChunks.$inferSelect;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
