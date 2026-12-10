import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Tiere {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    name?: string;
    tierart?: LookupValue;
    rasse?: string;
    geschlecht?: LookupValue;
    alter_geschaetzt?: string;
    hauptfoto?: string;
    charakter?: string;
    vertraeglich_kinder?: LookupValue;
    vertraeglich_katzen?: LookupValue;
    vertraeglich_hunde?: LookupValue;
    vermittlungsstatus?: LookupValue;
    tierarztbefunde?: string;
    herkunft?: LookupValue;
  };
}

export interface Adoptionsanfragen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    tier?: RecordUrl; // applookup -> URL zu 'Tiere' Record
    vorname?: string;
    nachname?: string;
    telefon?: string;
    email?: string;
    wohnart?: LookupValue;
    garten?: boolean;
    zur_miete?: boolean;
    vermieter_erlaubnis?: boolean;
    andere_tiere?: string;
    kinder_im_haushalt?: string;
    erfahrung?: string;
    nachricht?: string;
    datenschutz?: boolean;
    anfragestatus?: LookupValue;
  };
}

export const APP_IDS = {
  TIERE: '6b1a8a00c51d4e5833a2161f',
  ADOPTIONSANFRAGEN: '6b1a8a22236eb7a294b718f3',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'tiere': {
    tierart: [{ key: "hund", get label() { return lookupLabel('tiere', 'tierart', "hund") ?? "Hund"; } }, { key: "katze", get label() { return lookupLabel('tiere', 'tierart', "katze") ?? "Katze"; } }, { key: "kleintier", get label() { return lookupLabel('tiere', 'tierart', "kleintier") ?? "Kleintier"; } }, { key: "vogel", get label() { return lookupLabel('tiere', 'tierart', "vogel") ?? "Vogel"; } }, { key: "sonstiges", get label() { return lookupLabel('tiere', 'tierart', "sonstiges") ?? "Sonstiges"; } }],
    geschlecht: [{ key: "weiblich", get label() { return lookupLabel('tiere', 'geschlecht', "weiblich") ?? "Weiblich"; } }, { key: "maennlich", get label() { return lookupLabel('tiere', 'geschlecht', "maennlich") ?? "Männlich"; } }, { key: "unbekannt", get label() { return lookupLabel('tiere', 'geschlecht', "unbekannt") ?? "Unbekannt"; } }],
    vertraeglich_kinder: [{ key: "ja", get label() { return lookupLabel('tiere', 'vertraeglich_kinder', "ja") ?? "Ja"; } }, { key: "nein", get label() { return lookupLabel('tiere', 'vertraeglich_kinder', "nein") ?? "Nein"; } }, { key: "unbekannt", get label() { return lookupLabel('tiere', 'vertraeglich_kinder', "unbekannt") ?? "Unbekannt"; } }],
    vertraeglich_katzen: [{ key: "ja", get label() { return lookupLabel('tiere', 'vertraeglich_katzen', "ja") ?? "Ja"; } }, { key: "nein", get label() { return lookupLabel('tiere', 'vertraeglich_katzen', "nein") ?? "Nein"; } }, { key: "unbekannt", get label() { return lookupLabel('tiere', 'vertraeglich_katzen', "unbekannt") ?? "Unbekannt"; } }],
    vertraeglich_hunde: [{ key: "ja", get label() { return lookupLabel('tiere', 'vertraeglich_hunde', "ja") ?? "Ja"; } }, { key: "nein", get label() { return lookupLabel('tiere', 'vertraeglich_hunde', "nein") ?? "Nein"; } }, { key: "unbekannt", get label() { return lookupLabel('tiere', 'vertraeglich_hunde', "unbekannt") ?? "Unbekannt"; } }],
    vermittlungsstatus: [{ key: "in_pflege", get label() { return lookupLabel('tiere', 'vermittlungsstatus', "in_pflege") ?? "In Pflege"; } }, { key: "vermittelbar", get label() { return lookupLabel('tiere', 'vermittlungsstatus', "vermittelbar") ?? "Vermittelbar"; } }, { key: "reserviert", get label() { return lookupLabel('tiere', 'vermittlungsstatus', "reserviert") ?? "Reserviert"; } }, { key: "vermittelt", get label() { return lookupLabel('tiere', 'vermittlungsstatus', "vermittelt") ?? "Vermittelt"; } }],
    herkunft: [{ key: "fundtier", get label() { return lookupLabel('tiere', 'herkunft', "fundtier") ?? "Fundtier"; } }, { key: "abgabe", get label() { return lookupLabel('tiere', 'herkunft', "abgabe") ?? "Abgabe"; } }, { key: "beschlagnahmung", get label() { return lookupLabel('tiere', 'herkunft', "beschlagnahmung") ?? "Beschlagnahmung"; } }],
  },
  'adoptionsanfragen': {
    wohnart: [{ key: "wohnung", get label() { return lookupLabel('adoptionsanfragen', 'wohnart', "wohnung") ?? "Wohnung"; } }, { key: "haus", get label() { return lookupLabel('adoptionsanfragen', 'wohnart', "haus") ?? "Haus"; } }],
    anfragestatus: [{ key: "neu", get label() { return lookupLabel('adoptionsanfragen', 'anfragestatus', "neu") ?? "Neu"; } }, { key: "in_bearbeitung", get label() { return lookupLabel('adoptionsanfragen', 'anfragestatus', "in_bearbeitung") ?? "In Bearbeitung"; } }, { key: "besuch_vereinbart", get label() { return lookupLabel('adoptionsanfragen', 'anfragestatus', "besuch_vereinbart") ?? "Besuch vereinbart"; } }, { key: "angenommen", get label() { return lookupLabel('adoptionsanfragen', 'anfragestatus', "angenommen") ?? "Angenommen"; } }, { key: "abgelehnt", get label() { return lookupLabel('adoptionsanfragen', 'anfragestatus', "abgelehnt") ?? "Abgelehnt"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'tiere': {
    'name': 'string/text',
    'tierart': 'lookup/select',
    'rasse': 'string/text',
    'geschlecht': 'lookup/radio',
    'alter_geschaetzt': 'string/text',
    'hauptfoto': 'file',
    'charakter': 'string/textarea',
    'vertraeglich_kinder': 'lookup/radio',
    'vertraeglich_katzen': 'lookup/radio',
    'vertraeglich_hunde': 'lookup/radio',
    'vermittlungsstatus': 'lookup/select',
    'tierarztbefunde': 'string/textarea',
    'herkunft': 'lookup/select',
  },
  'adoptionsanfragen': {
    'tier': 'applookup/select',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
    'wohnart': 'lookup/radio',
    'garten': 'bool',
    'zur_miete': 'bool',
    'vermieter_erlaubnis': 'bool',
    'andere_tiere': 'string/textarea',
    'kinder_im_haushalt': 'string/text',
    'erfahrung': 'string/textarea',
    'nachricht': 'string/textarea',
    'datenschutz': 'bool',
    'anfragestatus': 'lookup/select',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateTiere = StripLookup<Tiere['fields']>;
export type CreateAdoptionsanfragen = StripLookup<Adoptionsanfragen['fields']>;