// Auto-generated. Per-entity form-enhancements config for "Adoptionsanfragen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["tier", {"row": ["vorname", "nachname"]}, {"row": ["telefon", "email"], "cols": "1fr 1fr"}, "wohnart", {"row": ["garten", "zur_miete"], "cols": "1fr 1fr"}, "vermieter_erlaubnis", "anfragestatus", "kinder_im_haushalt", "andere_tiere", "erfahrung", "nachricht", "datenschutz"],
  defaults: {},
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
