import { beforeEach, describe, expect, it, vi } from "vitest";
import * as XLSX from "xlsx";
import { calculatePaintEstimate } from "../shared/paint";
import { buildQuotationPdfPayload, buildWhatsAppQuotationUrl, hydrateQuotationMeta, serializeQuotationMeta } from "../shared/quotation";
import { filterCatalogRows, sortCatalogRows, validateCatalogImportRows } from "../shared/catalog";
import { buildCatalogExampleRows, buildCatalogTemplateRows, catalogTemplateHeaders } from "../shared/catalogTemplate";
import { parseCatalogWorkbook } from "../shared/catalogImport";
import { canContinueImport, canSubmitImport, createImportFlow, importProgressValue, transitionImportFlow } from "../shared/importProgress";
import { buildPaintProjectPayload } from "../shared/projectPayload";
import { isValidWhatsAppNumber, normalizeWhatsAppNumber } from "../shared/contact";
import { addPolygonPoint, movePolygonPoint, removePolygonPoint, resetPolygonToAi } from "../shared/polygon";
import { applyVisualizerWallColor, clampFurniturePosition, clampVisualizerZoom, getVisualizerOrbitPosition, getVisualizerRoomGeometry, getVisualizerSceneProfile } from "../shared/scene";
import { PHOTO_MAX_BYTES, validateProjectPhoto } from "../shared/photo";
import { parseQuotationRevisionSnapshot, restoreQuotationRevision } from "../shared/revision";
import { CALCULATOR_FORM_LABEL, CALCULATOR_FORM_OPTIONS, ROOM_PRESETS } from "../shared/calculator";

const dbMocks = vi.hoisted(() => ({
  listPaintProjects: vi.fn(async () => []),
  getPaintProject: vi.fn(async (publicId: string) => ({ publicId, name: "Mock Project" })),
  createPaintProject: vi.fn(async (input: any) => input),
  updatePaintProject: vi.fn(async (publicId: string, patch: any) => ({ publicId, ...patch })),
  deletePaintProject: vi.fn(async () => ({ success: true })),
  listProjectPhotos: vi.fn(async () => []),
  addProjectPhoto: vi.fn(async (input: any) => [input]),
  updateProjectPhotoMask: vi.fn(async () => []),
  listPaintProducts: vi.fn(async () => []),
  upsertPaintProduct: vi.fn(async (input: any) => [input]),
  bulkUpsertPaintProducts: vi.fn(async (input: any) => ({ imported: input.length })),
  deletePaintProduct: vi.fn(async () => ({ success: true })),
  listTaxRegions: vi.fn(async () => [{ id: 1, region: "Bandung", taxRate: 11, currency: "IDR" }]),
  upsertTaxRegion: vi.fn(async (input: any) => [{ id: 1, ...input }]),
  listQuotationRevisions: vi.fn(async () => []),
  createQuotationRevision: vi.fn(async (projectPublicId: string, snapshotJson: string) => [{ projectPublicId, revisionNumber: 1, snapshotJson }]),
  createPhotoUploadSession: vi.fn(async (input: any) => ({ ...input, status: "uploading", receivedChunks: 0 })),
  getPhotoUploadSession: vi.fn(async (uploadId: string) => ({ uploadId, projectPublicId: "public-project-1", fileName: "room.png", mimeType: "image/png", totalChunks: 2, receivedChunks: 0, status: "uploading" })),
  addPhotoUploadChunk: vi.fn(async () => ({ receivedChunks: 1 })),
  listPhotoUploadChunks: vi.fn(async () => [{ chunkIndex: 0, fileKey: "chunk-0", byteSize: 2 }, { chunkIndex: 1, fileKey: "chunk-1", byteSize: 2 }]),
  completePhotoUploadSession: vi.fn(async () => ({ status: "complete" })),
  cancelPhotoUploadSession: vi.fn(async () => ({ success: true })),
}));
const storageMock = vi.hoisted(() => ({ storagePut: vi.fn(async () => ({ key: "public-projects/mock/photo.png", url: "/manus-storage/public-projects/mock/photo.png" })), storageGetSignedUrl: vi.fn(async (key: string) => `https://storage.test/${key}`) }));
const llmMock = vi.hoisted(() => ({ invokeLLM: vi.fn(async () => ({ choices: [{ message: { content: JSON.stringify({ points: [{ x: 0.1, y: 0.2 }, { x: 0.9, y: 0.2 }, { x: 0.88, y: 0.85 }, { x: 0.12, y: 0.85 }], confidence: 94 }) } }] })) }));
vi.mock("./db", () => dbMocks);
vi.mock("./storage", () => storageMock);
vi.mock("./_core/llm", () => llmMock);
import { appRouter } from "./routers";

const payload = { publicId: "public-project-1", name: "Rumah Mock", projectType: "indoor" as const, calculatorInputs: "{}", selectedColors: "{}", shoppingList: "[]", quotationItems: "[]", quotationMeta: JSON.stringify({ taxRegion: "Bandung", taxRate: 11 }), totals: "{}" };
const caller = () => appRouter.createCaller({ user: null, req: {} as any, res: {} as any });

describe("paint planning", () => {
  beforeEach(() => vi.clearAllMocks());

  it("exposes one Calculator form named Hitung Spesifikasi", () => {
    expect(CALCULATOR_FORM_LABEL).toBe("Hitung Spesifikasi");
    expect(CALCULATOR_FORM_OPTIONS).toEqual(["Hitung Spesifikasi"]);
    expect(CALCULATOR_FORM_OPTIONS).not.toContain("Outdoor");
  });

  it("provides practical room-size presets for fast specification input", () => {
    expect(ROOM_PRESETS.map(preset => preset.id)).toEqual(["kamar-tidur", "ruang-keluarga", "ruang-tamu", "ruang-besar", "dapur", "kamar-mandi", "garasi"]);
    expect(ROOM_PRESETS.find(preset => preset.id === "ruang-keluarga")).toMatchObject({ length: 6, width: 4, height: 3 });
  });

  it("calculates flexible openings, waste, and product-size containers", () => {
    const result = calculatePaintEstimate({ length: 6, width: 4, height: 3, doors: 2, doorWidth: 0.9, doorHeight: 2.1, windows: 4, windowWidth: 1.2, windowHeight: 1.2, coats: 2, waste: 10, coverage: 12, price: 175000, labour: 675000, containerSizes: [20, 5, 2.5, 1] });
    expect(result.gross).toBe(60);
    expect(result.area).toBeCloseTo(50.46, 2);
    expect(result.litres).toBeCloseTo(9.251, 2);
    expect(result.purchaseLitres).toBe(10);
    expect(result.paint).toBe(1750000);
  });

  it("serves catalog data publicly", async () => {
    const products = await caller().catalog.products({ region: "Jabodetabek" });
    expect(products.length).toBeGreaterThanOrEqual(4);
    expect(products.every(product => product.coverage > 0 && product.sizes.length > 0)).toBe(true);
  });

  it("builds deterministic PDF payload and WhatsApp share URL", () => {
    const rows = [{ label: "Interior Premium", qty: 5, unit: "L", amount: 875000 }];
    const payload = buildQuotationPdfPayload({ projectName: "Rumah Demo", projectType: "Indoor", projectId: "public-project-1", total: 1250000, waste: 10, coats: 2, rows, documentNumber: "QT-2026-001", customerName: "Ayu", customerPhone: "08123", paymentTerms: "50% DP" });
    expect(payload.filename).toBe("rumah-demo-penawaran.pdf");
    expect(payload.lines[0]).toEqual({ text: "Interior Premium — 5 L", amount: 875000 });
    expect(payload.total).toBe(1250000);
    const taxedPayload = buildQuotationPdfPayload({ projectName: "Rumah Demo", projectType: "Indoor", projectId: "public-project-1", total: 1250000, waste: 10, coats: 2, rows, taxRate: 11 });
    expect(taxedPayload.subtotal).toBe(1250000);
    expect(taxedPayload.tax).toBe(137500);
    expect(taxedPayload.total).toBe(1387500);
    const quotationMeta = { documentNumber: "QT-1", customerName: "Ayu", customerPhone: "", paymentTerms: "50% DP", taxRegion: "Bandung", taxRate: 11, logoUrl: "" };
    const projectPayload = buildPaintProjectPayload({ publicId: "public-project-1", name: "Rumah Demo", projectType: "indoor", calculatorInputs: { coats: 2 }, selectedColors: { wall: "#ffffff", camera: { yaw: 22, pitch: 18, zoom: 1.1 }, furniture: [{ id: "sofa-1", x: 42, y: 55 }] }, shoppingList: [], quotationItems: [], quotationMeta, totals: { total: 1250000 } });
    expect(projectPayload.quotationMeta).toContain('"taxRate":11');
    expect(projectPayload.selectedColors).toContain('"yaw":22');
    expect(JSON.parse(projectPayload.selectedColors).furniture[0].id).toBe("sofa-1");
    expect(hydrateQuotationMeta(projectPayload.quotationMeta, { ...quotationMeta, taxRate: 0 }).taxRate).toBe(11);
    expect(payload.documentNumber).toBe("QT-2026-001");
    expect(payload.totalLabel).toBe("Total keseluruhan");
    expect(payload.note).toContain("cadangan");
    expect(payload.customerName).toBe("Ayu");
    expect(payload.paymentTerms).toBe("50% DP");
    const url = buildWhatsAppQuotationUrl({ projectName: "Rumah Demo", projectId: "public-project-1", total: 1250000, rows, documentNumber: "QT-2026-001", customerName: "Ayu", paymentTerms: "50% DP", taxRegion: "Bandung", taxRate: 11 }, value => `Rp ${value}`);
    expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Interior Premium: 5 L");
    expect(decodeURIComponent(url)).toContain("QT-2026-001");
    expect(decodeURIComponent(url)).toContain("Total keseluruhan");
    expect(decodeURIComponent(url)).toContain("50% DP");
  });

  it("builds a usable catalog template and sorts catalog rows", async () => {
    const template = buildCatalogTemplateRows();
    expect(template[0]).toEqual([...catalogTemplateHeaders]);
    expect(template).toHaveLength(1);
    expect(buildCatalogExampleRows()[1]?.[0]).toBe("EXAMPLE_DO_NOT_IMPORT");
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(buildCatalogTemplateRows()), "Products");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(buildCatalogExampleRows()), "Example");
    const bytes = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
    const parsedTemplate = await parseCatalogWorkbook({ arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
    expect(parsedTemplate.rows).toHaveLength(0);
    expect(parsedTemplate.errors).toHaveLength(0);
    const rows = [{ productId: "b", name: "Zinc", type: "Outdoor", coverage: 10, sizes: [5], region: "Bali", pricePerLitre: 190000, prices: [] }, { productId: "a", name: "Alba", type: "Indoor", coverage: 14, sizes: [5], region: "Bali", pricePerLitre: 170000, prices: [] }];
    expect(sortCatalogRows(rows, "name", "asc").map(row => row.name)).toEqual(["Alba", "Zinc"]);
    expect(sortCatalogRows(rows, "pricePerLitre", "desc")[0]?.pricePerLitre).toBe(190000);
    expect(filterCatalogRows(rows, "", "Indoor").map(row => row.name)).toEqual(["Alba"]);
    expect(filterCatalogRows(rows, "zinc", "all").map(row => row.productId)).toEqual(["b"]);
  });

  it("tracks import progress and cancellation deterministically", () => {
    expect(importProgressValue(1)).toBe(33);
    expect(importProgressValue(3)).toBe(100);
    expect(canContinueImport(false)).toBe(true);
    expect(canContinueImport(true)).toBe(false);
    const cancelled = transitionImportFlow(transitionImportFlow(createImportFlow(), "read"), "cancel");
    expect(cancelled.state).toBe("cancelled");
    expect(canSubmitImport(cancelled)).toBe(false);
    const bulkMutate = vi.fn();
    if (canSubmitImport(cancelled)) bulkMutate();
    expect(bulkMutate).not.toHaveBeenCalled();
  });

  it("validates and normalizes Indonesian WhatsApp numbers", () => {
    expect(normalizeWhatsAppNumber("0812 3456 7890")).toBe("6281234567890");
    expect(isValidWhatsAppNumber("+62 812-3456-7890")).toBe(true);
    expect(isValidWhatsAppNumber("021-555-123")).toBe(false);
  });

  it("supports deterministic polygon add, move, remove, and reset operations", () => {
    const ai = [{ x: 0.1, y: 0.1 }, { x: 0.9, y: 0.1 }, { x: 0.9, y: 0.9 }];
    const added = addPolygonPoint(ai, { x: 1.4, y: -0.2 });
    expect(added.at(-1)).toEqual({ x: 1, y: 0 });
    const moved = movePolygonPoint(added, 0, { x: 0.25, y: 0.3 });
    expect(moved[0]).toEqual({ x: 0.25, y: 0.3 });
    expect(removePolygonPoint(moved, 3)).toHaveLength(3);
    expect(resetPolygonToAi(ai)).toEqual(ai);
  });

  it("validates and bulk imports regional catalog rows", async () => {
    const result = validateCatalogImportRows([{ productId: "premium-wall", name: "Premium Wall", type: "Indoor", coverage: 12, sizes: [1, 5, 20], region: "Bandung", pricePerLitre: 170000, prices: [{ region: "Bandung", pricePerLitre: 170000 }, { region: "Bali", pricePerLitre: 180000 }] }]);
    expect(result.errors).toHaveLength(0);
    await caller().catalog.bulkImport({ products: result.rows });
    expect(dbMocks.bulkUpsertPaintProducts).toHaveBeenCalledWith([{ productId: "premium-wall", name: "Premium Wall", type: "Indoor", coverage: 12, sizes: [1, 5, 20], prices: [{ region: "Bandung", pricePerLitre: 170000 }, { region: "Bali", pricePerLitre: 180000 }] }]);
  });

  it("persists a manually corrected polygon", async () => {
    const points = [{ x: 0.05, y: 0.1 }, { x: 0.95, y: 0.1 }, { x: 0.9, y: 0.9 }];
    await caller().projects.updateMask({ publicId: payload.publicId, fileUrl: "https://cdn.example.com/room.png", maskJson: JSON.stringify(points), maskConfidence: 100, targetSurface: "wall" });
    expect(dbMocks.updateProjectPhotoMask).toHaveBeenCalledWith({ projectPublicId: payload.publicId, fileUrl: "https://cdn.example.com/room.png", maskJson: JSON.stringify(points), maskConfidence: 100, targetSurface: "wall" });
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

  it("returns a normalized AI wall polygon and stores its metadata", async () => {
    const result = await caller().projects.analyzePhoto({ publicId: payload.publicId, fileName: "room.png", mimeType: "image/png", dataUrl: "data:image/png;base64,aGk=", targetSurface: "wall" });
    expect(result.confidence).toBe(94);
    expect(result.points).toEqual([{ x: 0.1, y: 0.2 }, { x: 0.9, y: 0.2 }, { x: 0.88, y: 0.85 }, { x: 0.12, y: 0.85 }]);
    expect(llmMock.invokeLLM).toHaveBeenCalled();
    expect(dbMocks.addProjectPhoto).toHaveBeenCalledWith(expect.objectContaining({ maskConfidence: 94, targetSurface: "wall", maskJson: expect.stringContaining("0.1") }));
  });

  it("validates uploads and stores only metadata through the public procedure", async () => {
    await expect(caller().projects.get({ publicId: "x" })).rejects.toThrow();
    await expect(caller().projects.uploadPhoto({ publicId: payload.publicId, fileName: "room.png", mimeType: "image/png", dataUrl: "not-a-data-url" })).rejects.toThrow();
    await caller().projects.uploadPhoto({ publicId: payload.publicId, fileName: "room.png", mimeType: "image/png", dataUrl: "data:image/png;base64,aGk=" });
    expect(storageMock.storagePut).toHaveBeenCalled();
    expect(dbMocks.addProjectPhoto).toHaveBeenCalledWith(expect.objectContaining({ projectPublicId: payload.publicId, fileKey: expect.any(String), fileUrl: expect.any(String) }));
  });
});


describe("workspace upgrades", () => {
  beforeEach(() => vi.clearAllMocks());

  it("keeps the visualizer geometry recognizably spatial and open-plan", () => {
    const profile = getVisualizerSceneProfile("indoor", "living-room");
    expect(profile.hasPerspective).toBe(true);
    expect(profile.hasDepthShadow).toBe(true);
    expect(profile.surfaces).toEqual(["back-wall", "left-wall", "right-wall", "ceiling", "floor"]);
    expect(profile.depthLayers.floor).toBeGreaterThan(0);
    expect(profile.openings).toEqual(["window", "door"]);
  });

  it("defines a distinct 3D geometry signature for every room preset", () => {
    const signatures = ["bathroom", "kitchen", "living-room", "terrace"].map(id => getVisualizerRoomGeometry(id).signature.join("/"));
    expect(new Set(signatures).size).toBe(4);
    expect(getVisualizerRoomGeometry("bathroom").signature).toEqual(expect.arrayContaining(["bathtub", "shower-glass", "vanity", "toilet", "mirror"]));
    expect(getVisualizerRoomGeometry("kitchen").signature).toEqual(expect.arrayContaining(["cabinet-run", "wall-cabinets", "sink", "island", "cooktop"]));
    expect(getVisualizerRoomGeometry("living-room").signature).toEqual(expect.arrayContaining(["sofa", "tv-buffet", "bookshelf", "coffee-table"]));
    expect(getVisualizerRoomGeometry("terrace").signature).toEqual(expect.arrayContaining(["chair-left", "chair-right", "center-table", "planter"]));
  });

  it("clamps interactive camera zoom and draggable furniture positions", () => {
    expect(clampVisualizerZoom(0.2)).toBe(0.78);
    expect(clampVisualizerZoom(2)).toBe(1.35);
    expect(clampFurniturePosition(-10)).toBe(4);
    expect(clampFurniturePosition(120)).toBe(96);
    expect(clampFurniturePosition(50)).toBe(50);
  });

  it("calculates a real spherical orbit position for the 3D camera", () => {
    const front = getVisualizerOrbitPosition({ yaw: 0, pitch: 0, zoom: 1 });
    const side = getVisualizerOrbitPosition({ yaw: 90, pitch: 0, zoom: 1 });
    const elevated = getVisualizerOrbitPosition({ yaw: 0, pitch: 30, zoom: 1.35 });
    expect(front.x).toBeCloseTo(0, 5);
    expect(front.z).toBeCloseTo(11, 5);
    expect(side.x).toBeCloseTo(11, 5);
    expect(side.z).toBeCloseTo(0, 5);
    expect(elevated.y).toBeGreaterThan(front.y);
    expect(Math.hypot(elevated.x, elevated.y - 1.5, elevated.z)).toBeLessThan(11);
  });

  it("applies a selected studio color to the visualizer wall", () => {
    const current = { wall: "#e8ddce", accent: "#8b9a82", floor: "#b78e66", trim: "#f6f1e8" };
    expect(applyVisualizerWallColor(current, "#26343a")).toEqual({ ...current, wall: "#26343a" });
  });

  it("serves and updates tax configuration per region", async () => {
    const regions = await caller().taxes.regions();
    expect(regions[0]?.region).toBe("Bandung");
    await caller().taxes.upsert({ region: "Bali", taxRate: 12, currency: "IDR" });
    expect(dbMocks.upsertTaxRegion).toHaveBeenCalledWith({ region: "Bali", taxRate: 12, currency: "IDR" });
  });

  it("creates and lists quotation revisions publicly", async () => {
    await caller().projects.revisions.create({ publicId: payload.publicId, snapshotJson: JSON.stringify({ quotationMeta: { taxRegion: "Bandung", taxRate: 11 } }) });
    await caller().projects.revisions.list({ publicId: payload.publicId });
    expect(dbMocks.createQuotationRevision).toHaveBeenCalledWith(payload.publicId, expect.stringContaining("taxRate"));
    expect(dbMocks.listQuotationRevisions).toHaveBeenCalledWith(payload.publicId);
  });

  it("views and restores quotation revision metadata and line items", () => {
    const snapshotJson = JSON.stringify({ quotationMeta: { documentNumber: "QT-REV-02", customerName: "Budi", taxRegion: "Bali", taxRate: 12 }, quotationItems: [{ label: "Exterior Paint", qty: 4, unit: "L", amount: 800000 }], totals: { subtotal: 800000, tax: 96000, total: 896000 } });
    const viewed = parseQuotationRevisionSnapshot(snapshotJson);
    expect(viewed.quotationMeta?.documentNumber).toBe("QT-REV-02");
    const restored = restoreQuotationRevision(snapshotJson, { documentNumber: "OLD", customerName: "Old", customerPhone: "", paymentTerms: "COD", taxRegion: "Bandung", taxRate: 11, logoUrl: "" }, []);
    expect(restored.quotationMeta.customerName).toBe("Budi");
    expect(restored.quotationMeta.taxRate).toBe(12);
    expect(restored.quotationItems[0]?.label).toBe("Exterior Paint");
  });

  it("rejects invalid photo files consistently across upload entry points", () => {
    expect(validateProjectPhoto({ type: "image/png", size: PHOTO_MAX_BYTES }).ok).toBe(true);
    expect(validateProjectPhoto({ type: "image/gif", size: 100 }).ok).toBe(false);
    expect(validateProjectPhoto({ type: "image/jpeg", size: PHOTO_MAX_BYTES + 1 }).ok).toBe(false);
  });

  it("starts, uploads a chunk, and cancels an upload session without finalizing it", async () => {
    await caller().projects.uploadStart({ publicId: payload.publicId, uploadId: "upload-session-001", fileName: "room.png", mimeType: "image/png", totalChunks: 2 });
    await caller().projects.uploadChunk({ uploadId: "upload-session-001", chunkIndex: 0, dataUrl: "data:image/png;base64,aGk=" });
    await caller().projects.uploadCancel({ uploadId: "upload-session-001" });
    expect(dbMocks.createPhotoUploadSession).toHaveBeenCalledWith(expect.objectContaining({ projectPublicId: payload.publicId, totalChunks: 2 }));
    expect(storageMock.storagePut).toHaveBeenCalledWith(expect.stringContaining("chunks/upload-session-001/0.bin"), expect.any(Buffer), "application/octet-stream");
    expect(dbMocks.cancelPhotoUploadSession).toHaveBeenCalledWith("upload-session-001");
    expect(dbMocks.completePhotoUploadSession).not.toHaveBeenCalled();
  });
});
