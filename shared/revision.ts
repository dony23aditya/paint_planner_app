import type { QuotationMeta } from "./quotation";

export type RevisionQuotationItem = { label: string; qty: number; unit: string; amount: number };
export type RevisionSnapshot = {
  quotationMeta?: Partial<QuotationMeta>;
  quotationItems?: RevisionQuotationItem[];
  totals?: { subtotal?: number; tax?: number; total?: number; taxRate?: number };
  savedAt?: string;
};

export function parseQuotationRevisionSnapshot(snapshotJson: string): RevisionSnapshot {
  try {
    const parsed = JSON.parse(snapshotJson) as RevisionSnapshot;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function restoreQuotationRevision(snapshotJson: string, currentMeta: QuotationMeta, currentItems: RevisionQuotationItem[]) {
  const snapshot = parseQuotationRevisionSnapshot(snapshotJson);
  return {
    snapshot,
    quotationMeta: snapshot.quotationMeta ? { ...currentMeta, ...snapshot.quotationMeta } : currentMeta,
    quotationItems: Array.isArray(snapshot.quotationItems) ? snapshot.quotationItems : currentItems,
  };
}
