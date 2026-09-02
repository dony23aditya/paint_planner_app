export type CatalogImportRow = {
  productId: string;
  name: string;
  type: string;
  coverage: number;
  sizes: number[];
  region: string;
  pricePerLitre: number;
  prices: Array<{ region: string; pricePerLitre: number }>;
};

export type CatalogSortKey = "name" | "pricePerLitre" | "coverage";
export type CatalogTypeFilter = "all" | "Indoor" | "Outdoor";
export function filterCatalogRows<T extends Pick<CatalogImportRow, "name" | "productId" | "type">>(rows: T[], search: string, type: CatalogTypeFilter) {
  const normalizedSearch = search.trim().toLowerCase();
  return rows.filter(row => (type === "all" || row.type.toLowerCase() === type.toLowerCase()) && (!normalizedSearch || `${row.name} ${row.productId} ${row.type}`.toLowerCase().includes(normalizedSearch)));
}

export function sortCatalogRows<T extends Pick<CatalogImportRow, "name" | "pricePerLitre" | "coverage">>(rows: T[], key: CatalogSortKey, direction: "asc" | "desc") {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = key === "name" ? a.name.toLowerCase() : a[key];
    const right = key === "name" ? b.name.toLowerCase() : b[key];
    return (left < right ? -1 : left > right ? 1 : 0) * multiplier;
  });
}

export function validateCatalogImportRows(rows: CatalogImportRow[]) {
  const errors: string[] = [];
  const valid = rows.filter((row, index) => {
    const validId = /^[a-z0-9-]{3,80}$/.test(row.productId);
    const validPrices = row.prices.length > 0 && row.prices.every(price => price.region.trim().length >= 2 && Number.isInteger(price.pricePerLitre) && price.pricePerLitre > 0);
    const isValid = validId && row.name.trim().length >= 2 && row.type.trim().length >= 2 && Number.isInteger(row.coverage) && row.coverage > 0 && row.sizes.length > 0 && row.sizes.every(size => Number.isFinite(size) && size > 0) && validPrices;
    if (!isValid) errors.push(`Produk ${index + 1} tidak valid: periksa productId, coverage, sizes, region, dan pricePerLitre.`);
    return isValid;
  });
  return { rows: valid, errors };
}
