import { beforeEach, describe, expect, it, vi } from "vitest";
import { calculatePaintEstimate } from "../shared/paint";

const dbMocks = vi.hoisted(() => ({
  listPaintProjects: vi.fn(async () => []),
  getPaintProject: vi.fn(async (publicId: string) => ({ publicId, name: "Mock Project" })),
  createPaintProject: vi.fn(async (input: any) => input),
  updatePaintProject: vi.fn(async (publicId: string, patch: any) => ({ publicId, ...patch })),
  deletePaintProject: vi.fn(async () => ({ success: true })),
  listProjectPhotos: vi.fn(async () => []),
  addProjectPhoto: vi.fn(async (input: any) => [input]),
}));
const storageMock = vi.hoisted(() => ({ storagePut: vi.fn(async () => ({ key: "public-projects/mock/photo.png", url: "/manus-storage/public-projects/mock/photo.png" })) }));
vi.mock("./db", () => dbMocks);
vi.mock("./storage", () => storageMock);
import { appRouter } from "./routers";

const payload = { publicId: "public-project-1", name: "Rumah Mock", projectType: "indoor" as const, calculatorInputs: "{}", selectedColors: "{}", shoppingList: "[]", quotationItems: "[]", totals: "{}" };
const caller = () => appRouter.createCaller({ user: null, req: {} as any, res: {} as any });

describe("paint planning", () => {
  beforeEach(() => vi.clearAllMocks());

  it("calculates flexible openings, waste, and product-size containers", () => {
    const result = calculatePaintEstimate({ length: 6, width: 4, height: 3, doors: 2, doorWidth: 0.9, doorHeight: 2.1, windows: 4, windowWidth: 1.2, windowHeight: 1.2, coats: 2, waste: 10, coverage: 12, price: 175000, labour: 675000, containerSizes: [20, 5, 2.5, 1] });
    expect(result.gross).toBe(60);
    expect(result.area).toBeCloseTo(50.46, 2);
    expect(result.litres).toBeCloseTo(9.251, 2);
    expect(result.purchaseLitres).toBe(10);
    expect(result.paint).toBe(1750000);
  });

  it("serves catalog data publicly", async () => {
    const products = await caller().catalog.products();
    expect(products.length).toBeGreaterThanOrEqual(4);
    expect(products.every(product => product.coverage > 0 && product.sizes.length > 0)).toBe(true);
  });

  it("supports public project CRUD procedures", async () => {
    await caller().projects.create(payload);
    await caller().projects.list();
    await caller().projects.get({ publicId: payload.publicId });
    await caller().projects.update(payload);
    await caller().projects.remove({ publicId: payload.publicId });
    expect(dbMocks.createPaintProject).toHaveBeenCalledWith(payload);
    expect(dbMocks.listPaintProjects).toHaveBeenCalled();
    expect(dbMocks.getPaintProject).toHaveBeenCalledWith(payload.publicId);
    expect(dbMocks.updatePaintProject).toHaveBeenCalledWith(payload.publicId, payload);
    expect(dbMocks.deletePaintProject).toHaveBeenCalledWith(payload.publicId);
  });

  it("validates uploads and stores only metadata through the public procedure", async () => {
    await expect(caller().projects.get({ publicId: "x" })).rejects.toThrow();
    await expect(caller().projects.uploadPhoto({ publicId: payload.publicId, fileName: "room.png", mimeType: "image/png", dataUrl: "not-a-data-url" })).rejects.toThrow();
    await caller().projects.uploadPhoto({ publicId: payload.publicId, fileName: "room.png", mimeType: "image/png", dataUrl: "data:image/png;base64,aGk=" });
    expect(storageMock.storagePut).toHaveBeenCalled();
    expect(dbMocks.addProjectPhoto).toHaveBeenCalledWith(expect.objectContaining({ projectPublicId: payload.publicId, fileKey: expect.any(String), fileUrl: expect.any(String) }));
  });
});
