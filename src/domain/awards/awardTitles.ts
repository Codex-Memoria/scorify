import { sameData } from '@/lib/equal';
import { seededRandom } from '@/lib/random';
import { rankingOf } from '@/domain/game/scoring';
import { hasPlayer } from '@/domain/game/teams';
import { buildTimeline, finalRows } from './timeline';
import type { ParticipantId, PlayerId } from '@/domain/game/ids';
import { playedNewestFirst } from '@/domain/game/lifecycle';
import type { EarnedTitle, FinishedGame, Game } from '@/domain/game/types';
import type { Found, QualifiedTitle, Rarity, Scored, TitleId, Timeline } from './titleCatalog';
import { awardableTitles } from './awardableTitles';
import { titleDef } from './titleCatalog';
import type { Past } from './titleHistory';
import { createResultLog, pastResults } from './titleHistory';
import type { PlaceRule, Placing } from './titlePlacing';
import { meetsPlace, placingOf } from './titlePlacing';
import { memoryFactor, repeatsLastTitle } from './titleMemory';
import { chooseTitles } from './titleRule';

/**
 * Awarding a game's titles: each seat draws the one title titleRule.ts picks among those it
 * qualifies for, each title given once. Finished games keep theirs.
 */

/** The title a seat earned at the end of a game. */
export interface Title {
  readonly id: TitleId;
  readonly rarity: Rarity;
  readonly participantId: ParticipantId;
  /** The figure the text quotes: a score, a number of rounds or of places. */
  readonly value?: number;
  /** The other seat of the game a title is earned over, which its text names. */
  readonly rival?: ParticipantId;
}

/** What a game's titles are read from: its rounds as a timeline, and its players' earlier games. */
export function titleTimeline(game: Scored, past: Past): Timeline {
  return { ...buildTimeline(game), game, past, awardable: awardableTitles(game) };
}

/** The titles a seat qualifies for, in catalogue order. */
export function qualifiedTitles(t: Timeline, participantId: ParticipantId): QualifiedTitle[] {
  const placing = placingOf(t, participantId);
  return t.awardable.flatMap((def) => {
    const found = def.kind === 'performance' ? def.test(t, participantId) : placeFound(def.rule, placing, t);
    return found ? [{ def, ...detailsOf(found) }] : [];
  });
}

/** What a place title finds: nothing to quote, and it holds when the place fits and no seat has the title the rule rules out. */
function placeFound(rule: Readonly<PlaceRule>, placing: Readonly<Placing>, t: Timeline): Found {
  return meetsPlace(rule, placing) && !isRuledOut(rule, t) ? {} : undefined;
}

/** Whether some seat of the game qualifies for the title the rule asks nobody to qualify for; a title the game cannot award rules nothing out. */
function isRuledOut({ without }: Readonly<PlaceRule>, t: Timeline): boolean {
  const def = without && t.awardable.find((title) => title.id === without);
  return def?.kind === 'performance' && t.game.participants.some((p) => def.test(t, p.id));
}

/** What a title tells besides its id, as fields to spread: only those it has, so a game keeps nothing it does not need. */
function detailsOf({ value, rival }: Readonly<Pick<Title, 'value' | 'rival'>>): Pick<Title, 'value' | 'rival'> {
  return { ...(value === undefined ? {} : { value }), ...(rival === undefined ? {} : { rival }) };
}

/**
 * The titles seats earn, in final ranking order: at most one per seat and each title once, none
 * before the first round, none to a seat alone at the table, and none for a seat left with no title that
 * suits it. `random` returns a number in [0, 1): seeding it with the game id gives the same titles every
 * time the game is worked out.
 */
export function awardTitles(game: Scored, random: () => number, past: Past): Title[] {
  // With no rival, titles about leading, trailing or a streak would hold by default.
  if (game.rounds.length === 0 || game.participants.length < 2) return [];
  const t = titleTimeline(game, past);
  const seats = finalRows(t).map(({ participant, rank }) => {
    const earlier = past.get(participant.id);
    return {
      participantId: participant.id,
      rank,
      band: placingOf(t, participant.id).band,
      candidates: qualifiedTitles(t, participant.id).map((title) => ({
        title,
        memory: memoryFactor(earlier, title.def.id),
        isRepeat: repeatsLastTitle(earlier, title.def.id),
      })),
    };
  });
  return chooseTitles(seats, random).map(({ participantId, title }) => ({
    id: title.def.id,
    rarity: title.def.rarity,
    participantId,
    ...detailsOf(title),
  }));
}

/** The titles a finished game hands out, kept on the game; seeded with its id so they never change by chance. */
export function settleTitles(game: FinishedGame, games: readonly Game[]): Record<ParticipantId, EarnedTitle> {
  return settleFrom(game, pastResults(game, playedNewestFirst(games)));
}

function settleFrom(game: FinishedGame, past: Past): Record<ParticipantId, EarnedTitle> {
  const titles = awardTitles(game, seededRandom(game.id), past);
  return Object.fromEntries(titles.map(({ participantId, id, ...details }) => [participantId, { id, ...detailsOf(details) }]));
}

/** Titles kept on a game, in ranking order; titles from a newer version of the app are skipped. */
export function storedTitles(game: FinishedGame): Title[] {
  if (!game.titles) return [];
  return rankingOf(game).flatMap(({ participant }) => {
    const earned = game.titles?.[participant.id];
    const def = earned && titleDef(earned.id);
    return def ? [{ id: def.id, rarity: def.rarity, participantId: participant.id, ...detailsOf(earned) }] : [];
  });
}

/** A finished game's titles: the kept ones, or worked out for a finished game saved without them. */
export function titlesOf(game: FinishedGame, games: readonly Game[]): Title[] {
  // A game without rounds has no titles to award, so the history is never read for it.
  if (game.titles || game.rounds.length === 0) return storedTitles(game);
  return storedTitles({ ...game, titles: settleTitles(game, games) });
}

/** The title of the seat a player sat in, a team's title for its members. */
export function playerTitle(game: FinishedGame, games: readonly Game[], playerId: PlayerId): Title | undefined {
  const seat = game.participants.find((p) => hasPlayer(p, playerId));
  return seat && titlesOf(game, games).find((t) => t.participantId === seat.id);
}

/**
 * The titles to keep on a finished game being saved: the ones already given while its rounds stay
 * the same (registering a guest must not change them), worked out again otherwise.
 */
export function titlesOnSave(next: FinishedGame, saved: Game | undefined, games: readonly Game[]): Readonly<Record<ParticipantId, EarnedTitle>> {
  const kept = saved?.status === 'finished' ? saved.titles : undefined;
  return kept && sameData(saved?.rounds, next.rounds) ? kept : settleTitles(next, games);
}

/** A finished game with rounds saved without its titles, such as demonstration data or a backup that holds none. */
const awaitsTitles = (game: Game): game is FinishedGame => game.status === 'finished' && !game.titles && game.rounds.length > 0;

/**
 * Finished games that have no titles yet, given theirs oldest first so each draw sees the titles
 * before it. Run once at start on such games, so screens never work them out again.
 */
export function backfillTitles(games: readonly Game[]): FinishedGame[] {
  // Most starts find every game settled: nothing to rank then.
  if (!games.some(awaitsTitles)) return [];
  const settled: FinishedGame[] = [];
  // Each game reads its players' results so far, not the whole history.
  const log = createResultLog();
  for (const game of playedNewestFirst(games).reverse()) {
    const done = awaitsTitles(game) ? { ...game, titles: settleFrom(game, log.pastOf(game)) } : game;
    if (done !== game) settled.push(done);
    log.record(done);
  }
  return settled;
}

/** `games` in the same order, the finished ones that had no titles given theirs (see backfillTitles). */
export function withBackfilledTitles(games: readonly Game[]): Game[] {
  const settled = new Map(backfillTitles(games).map((g) => [g.id, g]));
  return games.map((g) => settled.get(g.id) ?? g);
}
