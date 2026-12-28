import type { CatalogGame } from '@/catalog/types';
import type { Dict } from '@/i18n';

/** A fact shown as a tile of the game guide: « Joueurs 2–8 ». */
export interface BoxTile {
  readonly label: string;
  readonly value: string;
}

/** Who made the game, « Magilano · Alexander Bernhardt · 2015 », or « Jeu traditionnel »; none when nothing is known. */
export function boxCredits(tr: Dict, game: Pick<CatalogGame, 'box'>): string | undefined {
  const { box } = game;
  if (!box) return undefined;
  if (box.traditional) return tr.guide.traditional;
  const credits = [box.publisher, box.designers?.join(', '), box.year === undefined ? undefined : String(box.year)].filter(Boolean);
  return credits.length > 0 ? credits.join(' · ') : undefined;
}

/** The players the rules take, then the playing time and the age the box gives, when it gives them. */
export function boxTiles(tr: Dict, game: Pick<CatalogGame, 'box' | 'rules'>): BoxTile[] {
  const { minPlayers, maxPlayers } = game.rules;
  const { playMinutes, minAge } = game.box ?? {};
  return [
    { label: tr.guide.players, value: minPlayers === maxPlayers ? String(minPlayers) : `${minPlayers}–${maxPlayers}` },
    ...(playMinutes ? [{ label: tr.guide.duration, value: tr.guide.minutes(playMinutes.min, playMinutes.max) }] : []),
    ...(minAge === undefined ? [] : [{ label: tr.guide.age, value: tr.guide.ageFrom(minAge) }]),
  ];
}
