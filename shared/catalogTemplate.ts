export const catalogTemplateHeaders = ["productId", "name", "type", "coverage", "sizes", "region", "pricePerLitre"] as const;

export function buildCatalogTemplateRows() {
  return [[...catalogTemplateHeaders]];
}

export function buildCatalogExampleRows() {
  return [
    [...catalogTemplateHeaders],
    ["EXAMPLE_DO_NOT_IMPORT", "Contoh produk (jangan impor)", "Indoor", 12, "1|2.5|5|20", "Jabodetabek", 175000],
  ];
}

export const catalogTemplateInstructions = [
  ["Kolom", "Keterangan"],
  ["productId", "slug huruf kecil dan tanda hubung, unik per produk"],
  ["sizes", "ukuran kemasan dalam liter, pisahkan dengan | contoh 1|2.5|5|20"],
  ["region", "wilayah harga seperti Jabodetabek, Bandung, Bali"],
  ["pricePerLitre", "harga integer IDR per liter tanpa simbol mata uang"],
  ["Example", "Sheet contoh hanya untuk referensi; jangan impor sheet ini"],
];
