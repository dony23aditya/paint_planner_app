export type QuotationRow = { label: string; qty: number; unit: string; amount: number };
export type QuotationMeta = { documentNumber: string; customerName: string; customerPhone: string; paymentTerms: string; taxRegion: string; taxRate: number; logoUrl: string };

export function serializeQuotationMeta(meta: QuotationMeta) {
  return JSON.stringify(meta);
}

export function hydrateQuotationMeta(raw: unknown, fallback: QuotationMeta) {
  try {
    const parsed = JSON.parse(String(raw));
    return parsed && typeof parsed === "object" ? { ...fallback, ...parsed,     taxRegion: typeof parsed.taxRegion === "string" ? parsed.taxRegion : fallback.taxRegion,
      taxRate: Math.max(0, Math.min(100, Number(parsed.taxRate) || 0)) } : fallback;
  } catch {
    return fallback;
  }
}

type QuotationPayload = { projectName: string; projectType: string; projectId: string; total: number; waste: number; coats: number; rows: QuotationRow[]; documentNumber?: string; customerName?: string; customerPhone?: string; paymentTerms?: string; taxRegion?: string; logoUrl?: string; taxRate?: number };

export function buildQuotationPdfPayload(input: QuotationPayload) {
  const subtotal = Number(input.total);
  const taxRate = Math.max(0, Number(input.taxRate) || 0);
  const tax = Math.round(subtotal * taxRate / 100);
  const grandTotal = subtotal + tax;
  return {
    filename: `${input.projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-penawaran.pdf`,
    heading: "CATSPACE 3D",
    title: "Penawaran proyek",
    subtitle: `${input.projectName} · ${input.projectType}`,
    reference: input.projectId.slice(0, 12).toUpperCase(),
    documentNumber: input.documentNumber || `QT-${input.projectId.slice(0, 8).toUpperCase()}`,
    customerName: input.customerName || "Pelanggan",
    customerPhone: input.customerPhone || "",
    paymentTerms: input.paymentTerms || "Termin pembayaran belum diatur",
    taxRegion: input.taxRegion || "Wilayah belum dipilih",
    logoUrl: input.logoUrl || "",
    lines: input.rows.map(row => ({ text: `${row.label} — ${row.qty} ${row.unit}`, amount: input.rows.length ? Number(row.amount) : 0 })),
    subtotalLabel: "Subtotal",
    subtotal,
    taxRate,
    taxLabel: `Pajak ${input.taxRegion ? `· ${input.taxRegion} ` : ""}(${taxRate}%)`,
    tax,
    totalLabel: "Total keseluruhan",
    total: grandTotal,
    note: `Termasuk cadangan ${input.waste}% dan ${input.coats} lapisan.`,
  };
}

export function buildWhatsAppQuotationUrl(input: Pick<QuotationPayload, "projectName" | "projectId" | "total" | "rows"> & Partial<Pick<QuotationPayload, "documentNumber" | "customerName" | "customerPhone" | "paymentTerms" | "taxRegion" | "taxRate">>, money: (value: number) => string) {
  const subtotal = Number(input.total);
  const taxRate = Math.max(0, Number(input.taxRate) || 0);
  const tax = Math.round(subtotal * taxRate / 100);
  const text = [`CATSPACE 3D — ${input.projectName}`, `Dokumen: ${input.documentNumber || input.projectId.slice(0, 12).toUpperCase()}`, `Pelanggan: ${input.customerName || "Pelanggan"}${input.customerPhone ? ` · ${input.customerPhone}` : ""}`, `Subtotal: ${money(subtotal)}`, `Pajak ${input.taxRegion ? `· ${input.taxRegion} ` : ""}(${taxRate}%): ${money(tax)}`, `Total keseluruhan: ${money(subtotal + tax)}`, ...input.rows.map(row => `• ${row.label}: ${row.qty} ${row.unit} — ${money(Number(row.amount))}`), `Termin: ${input.paymentTerms || "Sesuai kesepakatan"}`, `Referensi: ${input.projectId.slice(0, 12).toUpperCase()}`].join("\n");
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
