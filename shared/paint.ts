export type PaintEstimateInput = {
  length: number; width: number; height: number;
  doors: number; doorWidth: number; doorHeight: number;
  windows: number; windowWidth: number; windowHeight: number;
  coats: number; waste: number; coverage: number; price: number; labour: number;
  containerSizes?: number[];
};

export function calculatePaintEstimate(input: PaintEstimateInput) {
  const gross = 2 * (input.length + input.width) * input.height;
  const openings = input.doors * input.doorWidth * input.doorHeight + input.windows * input.windowWidth * input.windowHeight;
  const area = Math.max(0, gross - openings);
  const litres = area * input.coats / Math.max(1, input.coverage) * (1 + input.waste / 100);
  const sizes = [...(input.containerSizes?.length ? input.containerSizes : [1, 2.5, 5, 20])].sort((a, b) => b - a);
  const practicalSizes = litres <= 20 ? sizes.filter(size => size <= 5) : sizes;
  let remaining = Math.ceil(litres * 10) / 10;
  const containers: number[] = [];
  for (const size of practicalSizes) { while (remaining > 0.01 && remaining > size * 0.35) { containers.push(size); remaining -= size; } }
  if (remaining > 0.01) containers.push(practicalSizes[practicalSizes.length - 1] || sizes[sizes.length - 1]);
  const purchaseLitres = containers.reduce((sum, size) => sum + size, 0);
  const paint = purchaseLitres * input.price;
  const primer = input.coats > 1 ? area / Math.max(1, input.coverage) * input.price * 0.28 : 0;
  return { gross, openings, area, litres, containers, purchaseLitres, paint, primer, total: paint + primer + input.labour };
}
