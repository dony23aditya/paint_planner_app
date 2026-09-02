export function normalizeWhatsAppNumber(value: string) {
  const digits = value.replace(/[^0-9+]/g, "");
  if (digits.startsWith("+62")) return `62${digits.slice(3)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function isValidWhatsAppNumber(value: string) {
  const normalized = normalizeWhatsAppNumber(value);
  return /^628[1-9][0-9]{7,11}$/.test(normalized);
}
