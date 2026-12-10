/**
 * Required-field messages — WRITTEN BY THE BUILD AGENT, never by a heuristic.
 *
 * The layer knows two things about an empty required field: that it is
 * required and what its label is. Out of that it can only say „„Anreise" ist
 * ein Pflichtfeld". What the person should do instead („Bitte einen Gast
 * auswählen.") is meaning, and meaning is the agent's: the Phase-2 orchestrator
 * writes one short instruction per required field — what is needed, not why — to
 * `.intents-staging/messages.json`, the integration step validates it against
 * the app metadata and renders it into the block below. Scaffold updates keep
 * the block. Do not edit outside the markers.
 *
 * Every door reads this and nothing else: `useStepForm` (flows and public
 * pages), the generated {Entity}Dialog and the public form's server-error line.
 * A field without a sentence falls back to the label sentence — never to a
 * bare „Dieses Feld ist erforderlich".
 *
 * Required fields per entity (from the base view):
 *   - tiere: name (Name), tierart (Tierart), vermittlungsstatus (Vermittlungsstatus)
 *   - adoptionsanfragen: tier (Tier), vorname (Vorname), nachname (Nachname), telefon (Telefon), email (E-Mail), wohnart (Wohnst du in einer Wohnung oder in einem Haus?), datenschutz (Ich willige in die Verarbeitung meiner Daten zur Bearbeitung meiner Anfrage ein)
 */
import { t, tx } from '@/i18n';
import { labelOf, type EntityKey } from './rules';

/** The writable fields of each entity — the keys a message may address (generated). */
export interface MessageFields {
  "tiere": "name" | "tierart" | "rasse" | "geschlecht" | "alter_geschaetzt" | "hauptfoto" | "charakter" | "vertraeglich_kinder" | "vertraeglich_katzen" | "vertraeglich_hunde" | "vermittlungsstatus" | "tierarztbefunde" | "herkunft";
  "adoptionsanfragen": "tier" | "vorname" | "nachname" | "telefon" | "email" | "wohnart" | "garten" | "zur_miete" | "vermieter_erlaubnis" | "andere_tiere" | "kinder_im_haushalt" | "erfahrung" | "nachricht" | "datenschutz" | "anfragestatus";
}
export type MessageFieldKey<E extends EntityKey> = E extends keyof MessageFields ? MessageFields[E] : never;

export const REQUIRED_MESSAGES: { [E in EntityKey]?: Partial<Record<MessageFieldKey<E>, string>> } = {
  // <custom:messages>
  tiere: { name: "Bitte den Namen des Tieres eingeben.", tierart: "Bitte die Tierart wählen.", vermittlungsstatus: "Bitte den Vermittlungsstatus wählen." },
  adoptionsanfragen: { tier: "Bitte ein Tier auswählen.", vorname: "Bitte den Vornamen eingeben.", nachname: "Bitte den Nachnamen eingeben.", telefon: "Bitte eine Telefonnummer eingeben.", email: "Bitte eine E-Mail-Adresse eingeben.", wohnart: "Bitte Wohnung oder Haus wählen.", datenschutz: "Bitte der Datenverarbeitung zustimmen." },
  // </custom:messages>
};

/** The sentence shown when `key` of `entity` is required and empty — the
 *  agent's own text (translated at runtime like every page string), else the
 *  label sentence. Call it while rendering, not at module scope. */
export function requiredMessage(entity: EntityKey, key: string): string {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  if (own && own.trim()) return tx(own);
  return t('v_required', { label: labelOf(entity, key) });
}

/** True when the agent wrote a sentence for the field. */
export function hasOwnMessage(entity: EntityKey, key: string): boolean {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  return Boolean(own && own.trim());
}
