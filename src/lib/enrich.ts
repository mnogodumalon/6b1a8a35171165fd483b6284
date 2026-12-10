import type { EnrichedAdoptionsanfragen } from '@/types/enriched';
import type { Adoptionsanfragen, Tiere } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface AdoptionsanfragenMaps {
  tiereMap: Map<string, Tiere>;
}

export function enrichAdoptionsanfragen(
  adoptionsanfragen: Adoptionsanfragen[],
  maps: AdoptionsanfragenMaps
): EnrichedAdoptionsanfragen[] {
  return adoptionsanfragen.map(r => ({
    ...r,
    tierName: resolveDisplay(r.fields.tier, maps.tiereMap, 'name'),
  }));
}
