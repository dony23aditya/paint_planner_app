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
