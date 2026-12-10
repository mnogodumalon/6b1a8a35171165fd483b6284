/**
 * useTiereVermittlungPage — the workings of the public list page „tiere-vermittlung“, generated from the plan.
 * (designed page hook — a view `src/pages/public/TiereVermittlungView.tsx` draws what it returns; without one the
 *  generated page `designed/TiereVermittlung` draws it)
 *
 * Zeigt alle vermittelbaren und reservierten Tiere als Karten mit Foto. Reservierte Tiere tragen den deutlichen Hinweis „reserviert“. Besucher filtern nach Tierart. Tierarztbefunde und Herkunft werden nicht angezeigt.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port and
 * reads nothing itself.
 *
 * States: loading · unavailable (not published, or the list could not be read — `retry`) · ready.
 */
import { usePublicList, type PublicListView } from '@/lib/journey/usePublicList';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { usePageFrame, usePageLists, type PageList, type PageListDef } from '@/lib/journey/pageFrame';
import { useCounters, type Counters } from '@/lib/journey/useCounters';
import { LISTS } from '@/config/lists';
import { PAGES } from '@/config/pages';
import { LIST_DESIGNS } from '@/config/designs';

export const TiereVermittlungSlug = 'tiere-vermittlung';

export interface TiereVermittlungPage {
  state: 'loading' | 'unavailable' | 'missing-link' | 'ready';
  /** the page's own title (Seitenverwaltung) */
  heading: string;
  lead: string;
  list: PublicListView;
  /** the display counters per listed record („noch 7 frei“) — empty without a count source */
  counters: Counters;
  /** the lists the page shows beside its main part, by entity — narrowed to the link record and ordered (draw
   *  them where they help the visitor; `text(r, key)` reads a field, a reference by its record's name) */
  lists: Record<string, PageList>;
  retry(): void;
  base: PublicPageBase;
}

/** the lists the page shows beside its main part (the plan's display lists) */
const LISTS_READ: PageListDef[] = [];

export function useTiereVermittlungPage(): TiereVermittlungPage {
  // the frame (base, door, link); a list page has no link record of its own to read
  const { base } = usePageFrame(TiereVermittlungSlug, null);
  const design = LIST_DESIGNS[TiereVermittlungSlug];
  const list = usePublicList({ port: base.port, spec: LISTS[TiereVermittlungSlug], search: design.search, filters: design.filters, linkedId: base.linkedId });
  const counters = useCounters(base.port, PAGES[TiereVermittlungSlug]);
  const lists = usePageLists(base.port, base.linkedId, LISTS_READ);
  // a page per record opened without its link says so — never „could not be loaded“ (fleet 0.0.665: the program
  // and the ranking of ONE evening, opened bare, offered a retry that could never help)
  const state = base.status === 'loading' ? 'loading'
    : base.status === 'missing-link' ? 'missing-link'
      : base.status === 'unavailable' ? 'unavailable'
        : list.status === 'loading' ? 'loading'
          : list.status === 'error' ? 'unavailable' : 'ready';
  return { state, heading: base.title, lead: base.description, list, counters, lists, retry: () => { list.reload(); counters.reload(); }, base };
}
