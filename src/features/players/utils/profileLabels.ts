import type { Title } from '@/domain/awards/awardTitles';
import type { FinishedGame } from '@/domain/game/types';
import type { GameResult, PlayerStats } from '@/domain/stats/stats';
import type { Dict } from '@/i18n';
import { isPresent } from '@/lib/list';

/** One of the three headline figures of a profile. */
export interface ProfileFigure {
  readonly label: string;
  readonly value: string;
  /** Drawn in the accent colour, as the win rate. */
  readonly accent: boolean;
}

/** A personal record: what it is, a line under it, and the value its row shows. */
export interface ProfileRecord {
  readonly label: string;
  readonly sub: string;
  readonly value: string;
  /** The game a latest win or loss was set in, which its row opens; the streak has none. */
  readonly game?: FinishedGame;
}

/** A finished game of the recent form: won or not, and the letter that says it. */
export interface FormMark {
  readonly key: string;
  readonly won: boolean;
  readonly letter: string;
}

/** The latest finished games, oldest first, and what a screen reader says of them. */
export interface RecentForm {
  readonly marks: readonly FormMark[];
  readonly summary: string;
}

/** What a history row says: the place, the game, the title earned in it if any, and its day. */
interface HistoryEntryParts {
  readonly rank: number;
  readonly gameName: string;
  readonly title: Title | undefined;
  readonly date: string;
}

/** How many of the latest finished games the recent form shows. */
const FORM_LENGTH = 10;

/** Games played, win rate and podiums. */
export function profileFigures(stats: Readonly<PlayerStats>, tr: Dict): readonly ProfileFigure[] {
  return [
    { label: tr.profile.played, value: `${stats.played}`, accent: false },
    { label: tr.profile.wins, value: tr.format.percent(stats.winRate), accent: true },
    { label: tr.profile.podiums, value: `${stats.podiums}`, accent: false },
  ];
}

/**
 * The latest win and the latest loss when there are any, then the longest winning streak. Scores are
 * no record: they do not compare from one game to another. A shared first place is a win, as in the stats.
 */
export function profileRecords(stats: Readonly<PlayerStats>, tr: Dict): readonly ProfileRecord[] {
  const gameRecord = (label: string, result: GameResult | undefined): ProfileRecord | undefined =>
    result && { label, sub: result.game.name, value: tr.format.shortDate(result.game.endedAt), game: result.game };
  // `history` is newest first.
  const lastWin = stats.history.find((r) => r.hasWon);
  const lastLoss = stats.history.find((r) => !r.hasWon);
  const streak: ProfileRecord = { label: tr.profile.streak, sub: tr.profile.streakSub, value: tr.format.score(stats.longestStreak) };
  return [gameRecord(tr.profile.lastWin, lastWin), gameRecord(tr.profile.lastLoss, lastLoss), streak].filter(isPresent);
}

/** A record row read aloud as one button, each part set off by a comma: « Dernière victoire, Mille Sabords, 18 nov. ». */
export function recordEntryLabel({ label, sub, value }: Readonly<ProfileRecord>): string {
  return [label, sub, value].join(', ');
}

/** The latest finished games as wins and losses, oldest first; a shared first place is a win, as in the stats. */
export function recentForm(stats: Readonly<PlayerStats>, tr: Dict): RecentForm {
  const latest = stats.history.slice(0, FORM_LENGTH).reverse();
  const wins = latest.filter((r) => r.hasWon).length;
  return {
    marks: latest.map((r) => ({ key: r.game.id, won: r.hasWon, letter: r.hasWon ? tr.profile.formWin : tr.profile.formLoss })),
    summary: tr.profile.formA11y(wins, latest.length - wins),
  };
}

/** The title earned in a game as the history writes it: its name, then its rarity. */
export function historyTitleText(title: Title, tr: Dict): string {
  return `${tr.titles.names[title.id]} · ${tr.titles.rarity[title.rarity]}`;
}

/** A history row read aloud as one button, each part set off by a comma: « 1er : Skyjo, Sous-marin, Rare, 29 oct. ». */
export function historyEntryLabel({ rank, gameName, title, date }: Readonly<HistoryEntryParts>, tr: Dict): string {
  const earned = title ? [tr.titles.names[title.id], tr.titles.rarity[title.rarity]] : [];
  return [tr.common.rankLabel(tr.format.ordinal(rank), gameName), ...earned, date].join(', ');
}
