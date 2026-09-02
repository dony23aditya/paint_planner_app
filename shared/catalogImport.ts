import * as XLSX from "xlsx";
import type { CatalogImportRow } from "./catalog";

export type CatalogWorkbookFile = { arrayBuffer: () => Promise<ArrayBuffer> };

export async function parseCatalogWorkbook(file: CatalogWorkbookFile): Promise<{ rows: CatalogImportRow[]; errors: string[] }> {
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheetName = workbook.SheetNames.includes("Products") ? "Products" : workbook.SheetNames[0] || "";
  const sheet = workbook.Sheets[sheetName];
  const records = sheet ? XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" }) : [];
  const errors: string[] = [];
  const grouped = new Map<string, CatalogImportRow>();
  records.forEach((record, index) => {
    const value = (keys: string[]) => { const key = Object.keys(record).find(candidate => keys.includes(candidate.trim().toLowerCase())); return key ? String(record[key]).trim() : ""; };
    const name = value(["name", "product", "product name", "nama"]);
    const rawId = value(["productid", "product id", "sku", "kode"]) || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const productId = rawId.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    const type = value(["type", "category", "tipe"]) || "Indoor";
    const coverage = Number(value(["coverage", "spread", "daya sebar"]).replace(",", "."));
    const sizes = value(["sizes", "size", "kemasan"]).split(/[|,;]/).map(Number).filter(size => Number.isFinite(size) && size > 0);
    const regionName = value(["region", "wilayah", "area"]) || "Jabodetabek";
    const pricePerLitre = Number(value(["priceperlitre", "price per litre", "price", "harga"]).replace(/[^0-9.-]/g, ""));
    if (!name || !productId || !/^[a-z0-9-]{3,80}$/.test(productId) || !Number.isInteger(coverage) || coverage < 1 || sizes.length === 0 || !Number.isInteger(pricePerLitre) || pricePerLitre <= 0) { errors.push(`Baris ${index + 2}: name, coverage integer, sizes, dan price wajib valid.`); return; }
    const existing = grouped.get(productId) || { productId, name, type, coverage, sizes, region: regionName, pricePerLitre, prices: [] } as CatalogImportRow;
    const prices = existing.prices || [];
    prices.push({ region: regionName, pricePerLitre });
    grouped.set(productId, { ...existing, region: regionName, pricePerLitre, prices } as CatalogImportRow);
  });
  return { rows: Array.from(grouped.values()), errors };
}
