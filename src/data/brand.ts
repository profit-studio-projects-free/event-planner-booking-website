import type { BusinessSettings } from "../types";

export const FALLBACK_BRAND = {
  business_name: "Maison Verlaine",
  business_email: "hello@maisonverlaine.studio",
  business_phone: "+1 (415) 555 0144",
  business_address: "221 Hayes Street, Suite 3 · San Francisco, CA",
};

export const brandValue = (
  settings: Partial<BusinessSettings> | null | undefined,
  key: keyof typeof FALLBACK_BRAND
) => {
  const val = settings?.[key];
  if (typeof val === "string" && val.trim().length > 0) return val;
  return FALLBACK_BRAND[key];
};
