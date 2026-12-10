import type { Adoptionsanfragen } from './app';

export type EnrichedAdoptionsanfragen = Adoptionsanfragen & {
  tierName: string;
};
