import type { Href } from 'expo-router';
import type { DealGame } from '@/domain/game/dealRounds';
import type { EntrySheet } from '@/domain/game/entrySheet';
import { correctionSheet } from '@/domain/game/entrySheet';

/** Each sheet's route under /game/[id]/: the file of src/app that shows it. */
const SHEET_ROUTES = {
  tarot: 'tarot',
  milleBornes: 'mille-bornes',
  uno: 'uno',
  skyjo: 'skyjo',
  hearts: 'hearts',
  yams: 'yams',
  wins: 'wins',
  finishOrder: 'finish-order',
  molkky: 'molkky',
  darts: 'darts',
  babyfoot: 'babyfoot',
  pingPong: 'ping-pong',
  perPoint: 'per-point',
  mene: 'mene',
  manille: 'manille',
  klaverjas: 'klaverjas',
  skat: 'skat',
  doppelkopf: 'doppelkopf',
  belote: 'belote',
  final: 'final',
  round: 'round',
} as const satisfies Readonly<Record<EntrySheet, string>>;

/** A sheet's route segment, which typed routes check against the files of src/app. */
export type SheetRoute = (typeof SHEET_ROUTES)[EntrySheet];

/** The route segment that shows `sheet`. */
export function sheetRoute(sheet: EntrySheet): SheetRoute {
  return SHEET_ROUTES[sheet];
}

/** The link to correct round `index` (1-based) of `game`, on the sheet that corrects it (correctionSheet). */
export function correctionHref(game: DealGame, index: number): Href {
  return { pathname: `/game/[id]/${sheetRoute(correctionSheet(game, index))}`, params: { id: game.id, edit: String(index) } };
}
