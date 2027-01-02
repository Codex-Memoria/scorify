import type { ParticipantId } from '@/domain/game/ids';
import type { YamsBox, YamsEntry } from '@/domain/game/types';
import { canHaveExtraYams, reachesUpperBonus, sheetTotalWith, turnScore, YAMS_BOXES } from '@/domain/rulesets/yams/yams';
import type { TabbedSeat } from '@/features/round-entry/components/SeatTabs';
import { seatAfter } from '@/features/round-entry/utils/seatOrder';
import type { Dict } from '@/i18n';
import type { SheetColumn } from './sheetCells';

/** A player of the turn: their column of the sheet, and whether it has no box left. */
export interface YamsPlayer extends SheetColumn {
  readonly isFull: boolean;
  /** Whether the sheet asks if the dice made one more Yams: once a box is picked, over a Yams box at 50. */
  readonly asksExtraYams: boolean;
}

/** A player's sheet so far, and this turn's entry. */
export interface YamsPlayerInput extends Omit<SheetColumn, 'totals'> {
  /** What their Yams after the first earned in earlier turns. */
  readonly extraYams: number;
}

/** A player as the turn shows them. */
export function playerOf({ seat, name, filled, entry, extraYams }: YamsPlayerInput): YamsPlayer {
  return {
    seat,
    name,
    filled,
    entry,
    totals: sheetTotalWith(filled, entry, extraYams),
    isFull: filled.size === YAMS_BOXES.length,
    asksExtraYams: entry !== undefined && canHaveExtraYams(filled),
  };
}

/** The player's tab: their total, closed once their sheet is full, and where their turn stands for a screen reader. */
export function tabOf(tr: Dict, player: YamsPlayer): TabbedSeat {
  const { seat, name, totals, isFull } = player;
  return {
    participant: seat,
    name,
    standing: { total: totals.total },
    label: tr.yams.playerLabel(name, totals.total, statusOf(tr, player)),
    isClosed: isFull,
  };
}

/** The next player after `current` who still has this turn to enter, going round the table. */
export function playerToEnterAfter(players: readonly YamsPlayer[], current: ParticipantId): YamsPlayer | undefined {
  const at = players.findIndex((player) => player.seat.id === current);
  return seatAfter(players, at, (player) => !player.isFull && !player.entry);
}

/** The entries of the players who have entered their turn. */
export function enteredOf(players: readonly YamsPlayer[]): Map<ParticipantId, YamsEntry> {
  return new Map(players.flatMap(({ seat, entry }) => (entry ? [[seat.id, entry]] : [])));
}

/** Whether every player with a box left has entered their turn; never once all the sheets are full. */
export function isTurnEntered(players: readonly YamsPlayer[]): boolean {
  const playing = players.filter((player) => !player.isFull);

  return playing.length > 0 && playing.every((player) => player.entry !== undefined);
}

/** What the player scores this turn, its bonuses included, 0 without an entry. */
export function turnPoints({ filled, entry }: Pick<YamsPlayer, 'filled' | 'entry'>): number {
  return entry ? turnScore(filled, entry) : 0;
}

/** Whether this turn's entry brings the upper section's bonus. */
export function bringsBonus({ filled, entry }: Pick<YamsPlayer, 'filled' | 'entry'>): boolean {
  return entry !== undefined && reachesUpperBonus(filled, entry);
}

/** What a screen reader is told once a player's entry changes: the points or the cross, and the bonus it brings. */
export function entryAnnouncement(tr: Dict, filled: ReadonlyMap<YamsBox, number>, entry: YamsEntry): string {
  const box = tr.yams.boxes[entry.box];
  const result = entry.points === 0 ? tr.yams.status(box, tr.yams.crossedOut) : tr.yams.pointsFor(entry.points, box);
  return bringsBonus({ filled, entry }) ? `${result}. ${tr.yams.bonusNow}` : result;
}

function statusOf(tr: Dict, { isFull, entry }: YamsPlayer): string {
  if (isFull) return tr.yams.sheetFull;
  if (!entry) return tr.yams.toPlay;
  return tr.yams.status(tr.yams.boxes[entry.box], entry.points === 0 ? tr.yams.crossedOut : `+${entry.points}`);
}
