import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { addProjectPhoto, createPaintProject, deletePaintProject, getPaintProject, listPaintProjects, listProjectPhotos, updatePaintProject } from "./db";
import { storagePut } from "./storage";

const jsonText = z.string().max(200_000);
const projectPayload = z.object({
  publicId: z.string().min(8).max(64),
  name: z.string().trim().min(1).max(160),
  projectType: z.enum(["indoor", "outdoor"]),
  calculatorInputs: jsonText,
  selectedColors: jsonText,
  shoppingList: jsonText,
  quotationItems: jsonText,
  totals: jsonText,
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  catalog: router({
    products: publicProcedure.query(() => [
      { id: "interior-premium", name: "Interior Premium", coverage: 12, sizes: [1, 2.5, 5, 20], pricePerLitre: 175000, type: "Indoor" },
      { id: "exterior-weather", name: "Exterior Weather Shield", coverage: 10, sizes: [1, 2.5, 5, 20], pricePerLitre: 195000, type: "Outdoor" },
      { id: "primer-sealer", name: "Primer Sealer", coverage: 11, sizes: [1, 2.5, 5, 20], pricePerLitre: 125000, type: "Primer" },
      { id: "waterproof-flex", name: "Waterproof Flex", coverage: 8, sizes: [1, 4, 20], pricePerLitre: 220000, type: "Waterproof" },
    ]),
  }),
  projects: router({
    list: publicProcedure.query(() => listPaintProjects()),
    get: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64) })).query(({ input }) => getPaintProject(input.publicId)),
    photos: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64) })).query(({ input }) => listProjectPhotos(input.publicId)),
    create: publicProcedure.input(projectPayload).mutation(({ input }) => createPaintProject(input)),
    update: publicProcedure.input(projectPayload).mutation(({ input }) => updatePaintProject(input.publicId, input)),
    remove: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64) })).mutation(({ input }) => deletePaintProject(input.publicId)),
    uploadPhoto: publicProcedure.input(z.object({ publicId: z.string().min(8).max(64), fileName: z.string().min(1).max(255), mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]), dataUrl: z.string().max(8_000_000) })).mutation(async ({ input }) => {
      const match = input.dataUrl.match(/^data:[^;]+;base64,(.+)$/);
      if (!match) throw new Error("Invalid image data");
      const buffer = Buffer.from(match[1], "base64");
      if (buffer.length > 5_000_000) throw new Error("Image is too large; maximum is 5 MB");
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const stored = await storagePut(`public-projects/${input.publicId}/${Date.now()}-${safeName}`, buffer, input.mimeType);
      return addProjectPhoto({ projectPublicId: input.publicId, fileKey: stored.key, fileUrl: stored.url, fileName: input.fileName, mimeType: input.mimeType });
    }),
  }),
});

export type AppRouter = typeof appRouter;
