import type { Game } from '@/domain/game/types';
import type { TestApp } from './testApp';
import { seatIdsOf } from './seats';

/** The draft services of a test app, which hold what a game's entry sheets keep. */
type DraftServices = Pick<TestApp['services'], 'roundDrafts' | 'matchDrafts' | 'finishOrderDrafts' | 'sheetDrafts' | 'pointDrafts'>;

/** Keeps a round, a match, a finish order, an end-of-game sheet and a point counter draft for `game`, as its entry sheets do. */
export function keepDrafts({ roundDrafts, matchDrafts, finishOrderDrafts, sheetDrafts, pointDrafts }: DraftServices, game: Game): void {
  const [seat] = seatIdsOf(game, 1);
  roundDrafts.save(game.id, {
    roundNumber: 1,
    editing: false,
    values: Object.fromEntries(game.participants.map((p) => [p.id, '5'])),
    entered: [seat],
  });
  matchDrafts.save(game.id, { points: [seat], length: 10 });
  finishOrderDrafts.save(game.id, [[seat]]);
  sheetDrafts.save(game.id, { editing: false, texts: { [seat]: { trees: '5' } } });
  pointDrafts.save(game.id, { seat, presses: 2 });
}

/** Which of `game`'s drafts (`round`, `match`, `order`, `sheet`, `points`) the entry sheets would still find. */
export function draftsKept({ roundDrafts, matchDrafts, finishOrderDrafts, sheetDrafts, pointDrafts }: DraftServices, game: Game): string[] {
  const seats = game.participants.map((p) => p.id);
  const loaded = {
    round: roundDrafts.load(game.id, seats, 1, false),
    match: matchDrafts.load(game.id, seats),
    order: finishOrderDrafts.load(game.id, seats),
    sheet: sheetDrafts.load(game.id, seats, false),
    points: pointDrafts.load(game.id, seats),
  };
  return Object.entries(loaded).flatMap(([name, draft]) => (draft ? [name] : []));
}
