// Generated from the plan — the page „adoptionsanfrage“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useAdoptionsanfragePage } from '@/lib/journey/pages/Adoptionsanfrage';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function Adoptionsanfrage() {
  return <DesignedPage slug="adoptionsanfrage" blocks={PAGE_BLOCKS['adoptionsanfrage']} page={useAdoptionsanfragePage()} draw={DRAW} />;
}
