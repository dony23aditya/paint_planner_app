import { serializeQuotationMeta, type QuotationMeta } from "./quotation";

export type ProjectPayloadInput = {
  publicId: string;
  name: string;
  projectType: "indoor" | "outdoor";
  calculatorInputs: unknown;
  selectedColors: unknown;
  shoppingList: unknown;
  quotationItems: unknown;
  quotationMeta: QuotationMeta;
  totals: unknown;
};

export function buildPaintProjectPayload(input: ProjectPayloadInput) {
  return {
    publicId: input.publicId,
    name: input.name,
    projectType: input.projectType,
    calculatorInputs: JSON.stringify(input.calculatorInputs),
    selectedColors: JSON.stringify(input.selectedColors),
    shoppingList: JSON.stringify(input.shoppingList),
    quotationItems: JSON.stringify(input.quotationItems),
    quotationMeta: serializeQuotationMeta(input.quotationMeta),
    totals: JSON.stringify(input.totals),
  };
}
