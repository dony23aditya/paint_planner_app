export type QuotationRow = { label: string; qty: number; unit: string; amount: number };

type QuotationPayload = { projectName: string; projectType: string; projectId: string; total: number; waste: number; coats: number; rows: QuotationRow[] };

export function buildQuotationPdfPayload(input: QuotationPayload) {
  return {
    filename: `${input.projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-quotation.pdf`,
    heading: "CATSPACE 3D",
    title: "Project quotation",
    subtitle: `${input.projectName} · ${input.projectType}`,
    reference: input.projectId.slice(0, 12).toUpperCase(),
    lines: input.rows.map(row => ({ text: `${row.label} — ${row.qty} ${row.unit}`, amount: input.rows.length ? Number(row.amount) : 0 })),
    totalLabel: "Estimated total",
    total: Number(input.total),
    note: `Includes ${input.waste}% waste factor and ${input.coats} coats.`,
  };
}

export function buildWhatsAppQuotationUrl(input: Pick<QuotationPayload, "projectName" | "projectId" | "total" | "rows">, money: (value: number) => string) {
  const text = [`CATSPACE 3D — ${input.projectName}`, `Quotation: ${money(input.total)}`, ...input.rows.map(row => `• ${row.label}: ${row.qty} ${row.unit} — ${money(Number(row.amount))}`), `Ref: ${input.projectId.slice(0, 12).toUpperCase()}`].join("\n");
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
