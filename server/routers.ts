import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { addProjectPhoto, bulkUpsertPaintProducts, createPaintProject, deletePaintProduct, deletePaintProject, getPaintProject, listPaintProducts, listPaintProjects, listProjectPhotos, updatePaintProject, updateProjectPhotoMask, upsertPaintProduct } from "./db";
import { storagePut } from "./storage";

const jsonText = z.string().max(200_000);
const projectPayload = z.object({
  publicId: z.string().min(8).max(64), name: z.string().trim().min(1).max(160), projectType: z.enum(["indoor", "outdoor"]),
  calculatorInputs: jsonText, selectedColors: jsonText, shoppingList: jsonText, quotationItems: jsonText, quotationMeta: jsonText.optional(), totals: jsonText,
});
const fallbackProducts = [
  { id: "interior-premium", productId: "interior-premium", name: "Interior Premium", coverage: 12, sizes: [1, 2.5, 5, 20], pricePerLitre: 175000, type: "Indoor", region: "Jabodetabek" },
  { id: "exterior-weather", productId: "exterior-weather", name: "Exterior Weather Shield", coverage: 10, sizes: [1, 2.5, 5, 20], pricePerLitre: 195000, type: "Outdoor", region: "Jabodetabek" },
  { id: "primer-sealer", productId: "primer-sealer", name: "Primer Sealer", coverage: 11, sizes: [1, 2.5, 5, 20], pricePerLitre: 125000, type: "Primer", region: "Jabodetabek" },
  { id: "waterproof-flex", productId: "waterproof-flex", name: "Waterproof Flex", coverage: 8, sizes: [1, 4, 20], pricePerLitre: 220000, type: "Waterproof", region: "Jabodetabek" },
];
const regionPriceFactor: Record<string, number> = { Jabodetabek: 1, Bandung: 0.98, Surabaya: 1.02, Bali: 1.06, Makassar: 1.09 };

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { const cookieOptions = getSessionCookieOptions(ctx.req); ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 }); return { success: true } as const; }),
  }),
  catalog: router({
    products: publicProcedure.input(z.object({ region: z.string().trim().min(2).max(80).default("Jabodetabek") })).query(async ({ input }) => {
      const stored = await listPaintProducts(input.region);
      if (stored.length) return stored;
      const factor = regionPriceFactor[input.region] || 1;
      return fallbackProducts.map(product => ({ ...product, region: input.region, pricePerLitre: Math.round(product.pricePerLitre * factor) }));
    }),
    upsert: publicProcedure.input(z.object({ productId: z.string().regex(/^[a-z0-9-]+$/).min(3).max(80), name: z.string().trim().min(2).max(160), type: z.string().trim().min(2).max(64), coverage: z.number().int().min(1).max(100), sizes: z.array(z.number().positive().max(100)).min(1).max(8), prices: z.array(z.object({ region: z.string().trim().min(2).max(80), pricePerLitre: z.number().int().positive().max(10_000_000) })).min(1).max(20) })).mutation(({ input }) => upsertPaintProduct({ productId: input.productId, name: input.name, type: input.type, coverage: input.coverage, sizes: JSON.stringify(input.sizes), active: 1 }, input.prices)),
    remove: publicProcedure.input(z.object({ productId: z.string().min(3).max(80) })).mutation(({ input }) => deletePaintProduct(input.productId)),
    bulkImport: publicProcedure.input(z.object({ products: z.array(z.object({ productId: z.string().regex(/^[a-z0-9-]+$/).min(3).max(80), name: z.string().trim().min(2).max(160), type: z.string().trim().min(2).max(64), coverage: z.number().int().min(1).max(100), sizes: z.array(z.number().positive().max(100)).min(1).max(8), prices: z.array(z.object({ region: z.string().trim().min(2).max(80), pricePerLitre: z.number().int().positive().max(10_000_000) })).min(1).max(20) })).min(1).max(200) })).mutation(({ input }) => bulkUpsertPaintProducts(input.products)),
  }),
  projects: router({
    list: publicProcedure.query(() => listPaintProjects()),
    get: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64) })).query(({ input }) => getPaintProject(input.publicId)),
    photos: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64) })).query(({ input }) => listProjectPhotos(input.publicId)),
    create: publicProcedure.input(projectPayload).mutation(({ input }) => createPaintProject(input)),
    update: publicProcedure.input(projectPayload).mutation(({ input }) => updatePaintProject(input.publicId, input)),
    remove: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64) })).mutation(({ input }) => deletePaintProject(input.publicId)),
    uploadPhoto: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64), fileName: z.string().min(1).max(255), mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]), dataUrl: z.string().max(8_000_000) })).mutation(async ({ input }) => {
      const match = input.dataUrl.match(/^data:[^;]+;base64,(.+)$/); if (!match) throw new Error("Invalid image data");
      const buffer = Buffer.from(match[1], "base64"); if (buffer.length > 5_000_000) throw new Error("Image is too large; maximum is 5 MB");
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const stored = await storagePut(`public-projects/${input.publicId}/${Date.now()}-${safeName}`, buffer, input.mimeType);
      return addProjectPhoto({ projectPublicId: input.publicId, fileKey: stored.key, fileUrl: stored.url, fileName: input.fileName, mimeType: input.mimeType, targetSurface: "wall" });
    }),
    updateMask: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64), fileUrl: z.string().min(1).max(1000), maskJson: jsonText, maskConfidence: z.number().int().min(0).max(100), targetSurface: z.enum(["wall", "ceiling", "floor"]) })).mutation(({ input }) => updateProjectPhotoMask({ projectPublicId: input.publicId, fileUrl: input.fileUrl, maskJson: input.maskJson, maskConfidence: input.maskConfidence, targetSurface: input.targetSurface })),
    analyzePhoto: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64), fileName: z.string().min(1).max(255), mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]), dataUrl: z.string().max(8_000_000), targetSurface: z.enum(["wall", "ceiling", "floor"]).default("wall") })).mutation(async ({ input }) => {
      const match = input.dataUrl.match(/^data:[^;]+;base64,(.+)$/); if (!match) throw new Error("Invalid image data");
      const buffer = Buffer.from(match[1], "base64"); if (buffer.length > 5_000_000) throw new Error("Image is too large; maximum is 5 MB");
      const vision = await invokeLLM({
        messages: [
          { role: "system", content: "You are a precise architectural image analyst. Return only JSON matching the schema. Identify one dominant paintable wall or facade plane. Coordinates are normalized 0 to 1 with origin at the top left. If no reliable wall is visible, return an empty points array and low confidence." },
          { role: "user", content: [{ type: "text", text: `Find the polygon for the ${input.targetSurface} area that can be recolored. Keep points ordered clockwise and use 4 to 8 points.` }, { type: "image_url", image_url: { url: input.dataUrl, detail: "high" } }] },
        ],
        response_format: { type: "json_schema", json_schema: { name: "wall_mask", strict: true, schema: { type: "object", properties: { points: { type: "array", items: { type: "object", properties: { x: { type: "number" }, y: { type: "number" } }, required: ["x", "y"], additionalProperties: false } }, confidence: { type: "integer", minimum: 0, maximum: 100 } }, required: ["points", "confidence"], additionalProperties: false } } },
      });
      const content = vision.choices?.[0]?.message?.content; const mask = JSON.parse(typeof content === "string" ? content : "{}");
      if (!Array.isArray(mask.points) || typeof mask.confidence !== "number") throw new Error("AI returned an invalid wall mask");
      const points = mask.points.filter((point: any) => Number.isFinite(point.x) && Number.isFinite(point.y)).map((point: any) => ({ x: Math.min(1, Math.max(0, point.x)), y: Math.min(1, Math.max(0, point.y)) }));
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const stored = await storagePut(`public-projects/${input.publicId}/${Date.now()}-${safeName}`, buffer, input.mimeType);
      await addProjectPhoto({ projectPublicId: input.publicId, fileKey: stored.key, fileUrl: stored.url, fileName: input.fileName, mimeType: input.mimeType, targetSurface: input.targetSurface, maskJson: JSON.stringify(points), maskConfidence: Math.round(mask.confidence) });
      return { imageUrl: stored.url, points, confidence: Math.round(mask.confidence) };
    }),
  }),
});

export type AppRouter = typeof appRouter;
