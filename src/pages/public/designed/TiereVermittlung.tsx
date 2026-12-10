// Generated from the plan — the page „tiere-vermittlung“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedList } from '@/components/public/DesignedList';
import { PAGE_BLOCKS } from '@/config/designs';
import { useTiereVermittlungPage } from '@/lib/journey/pages/TiereVermittlung';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { list: DesignedList } as unknown as BlockDrawers;

export default function TiereVermittlung() {
  return <DesignedPage slug="tiere-vermittlung" blocks={PAGE_BLOCKS['tiere-vermittlung']} page={useTiereVermittlungPage()} draw={DRAW} />;
}
