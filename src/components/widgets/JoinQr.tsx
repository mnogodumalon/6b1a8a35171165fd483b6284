/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <TiereVermittlungQr size="34vh" />   → #/public/tiere-vermittlung (one link for everybody)
 *   <AdoptionsanfrageQr recordId={<id of the tiere record>} size="34vh" />   → #/public/adoptionsanfrage?…=<that record>
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „tiere-vermittlung“ — one link for everybody — Zeigt alle vermittelbaren und reservierten Tiere als Karten mit Foto. Reservierte Tiere tragen den deutlichen Hinweis „reserviert“. Besucher filtern nach Tierar */
export function TiereVermittlungQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="tiere-vermittlung" {...qr} />;
}
export function useTiereVermittlungLink() {
  return usePublicPageLink('', null, 'tiere-vermittlung');
}

/** „adoptionsanfrage“ for ONE tiere record — Interessenten stellen die Adoptionsanfrage für genau das Tier, dessen Link oder QR-Code sie geöffnet haben. Foto und Name des Tieres stehen oben. Wer zur Miete  */
export function AdoptionsanfrageQr({ recordId, ...qr }: ForRecord) {
  return <PublicPageQr entity="tiere" recordId={recordId} page="adoptionsanfrage" {...qr} />;
}
export function useAdoptionsanfrageLink(recordId: string | null | undefined) {
  return usePublicPageLink('tiere', recordId, 'adoptionsanfrage');
}
