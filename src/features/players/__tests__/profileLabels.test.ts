import { describe, expect, it } from '@jest/globals';
import type { GameResult, PlayerStats } from '@/domain/stats/stats';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import fr from '@/i18n/fr';
import { historyEntryLabel, profileFigures, profileRecords, recentForm, recordEntryLabel } from '@/features/players/utils/profileLabels';
import { firstOf, required } from '@/test/required';

const stats: PlayerStats = { played: 8, wins: 2, winRate: 0.25, podiums: 5, topGames: [], longestStreak: 2, history: [] };

const DAY_MS = 86_400_000;

/** Results newest first, as the stats list them: `true` for a win. Game `i` is named `Game i` and ends `i` days before the newest. */
function history(wins: readonly boolean[]): GameResult[] {
  return wins.map((won, i) => {
    const running = {
      id: toGameId(`g${i}`),
      templateId: null,
      name: `Game ${i}`,
      rulesSnapshot: QUICK_RULES,
      participants: [],
      rounds: [],
      status: 'running',
      startedAt: 0,
    } as const;
    return { game: finishGame(running, 'manual', (wins.length - i) * DAY_MS), rank: won ? 1 : 2, hasWon: won };
  });
}

describe('profile labels', () => {
  it('shows games played, the win rate in the accent colour, and podiums', () => {
    expect(profileFigures(stats, fr)).toEqual([
      { label: fr.profile.played, value: '8', accent: false },
      { label: fr.profile.wins, value: fr.format.percent(0.25), accent: true },
      { label: fr.profile.podiums, value: '5', accent: false },
    ]);
  });

  it('lists the longest streak alone while no game is finished', () => {
    expect(profileRecords(stats, fr)).toEqual([{ label: fr.profile.streak, sub: fr.profile.streakSub, value: fr.format.score(2) }]);
  });

  it('lists the latest win and the latest loss with their game and day, then the longest streak', () => {
    const results = history([false, true, true, false]);
    const [lost, won] = firstOf(results, 2, 'the results');

    expect(profileRecords({ ...stats, history: results }, fr)).toEqual([
      { label: fr.profile.lastWin, sub: 'Game 1', value: fr.format.shortDate(won.game.endedAt), game: won.game },
      { label: fr.profile.lastLoss, sub: 'Game 0', value: fr.format.shortDate(lost.game.endedAt), game: lost.game },
      { label: fr.profile.streak, sub: fr.profile.streakSub, value: fr.format.score(2) },
    ]);
  });

  it.each([
    ['loss', 'lost', [true, true], [fr.profile.lastWin, fr.profile.streak]],
    ['win', 'won', [false, false], [fr.profile.lastLoss, fr.profile.streak]],
  ])('leaves the latest %s out for a player who never %s', (_record, _verb, results, expected) => {
    const labels = profileRecords({ ...stats, history: history(results) }, fr).map((r) => r.label);

    expect(labels).toEqual(expected);
  });

  it('reads a record aloud as its label, game and day, each part set off by a comma', () => {
    const win = required(profileRecords({ ...stats, history: history([true]) }, fr)[0], 'the win record');

    expect(recordEntryLabel(win)).toBe(`Dernière victoire, Game 0, ${fr.format.shortDate(DAY_MS)}`);
  });

  it('gives the streak no game, so no row opens one', () => {
    expect(profileRecords(stats, fr).map((r) => r.game)).toEqual([undefined]);
  });

  it('shows the latest ten games oldest first, wins and losses', () => {
    const results = history([true, false, ...Array.from({ length: 10 }, () => true)]);

    const form = recentForm({ ...stats, history: results }, fr);

    expect(form.marks).toHaveLength(10);
    expect(form.marks.at(-1)).toEqual({ key: 'g0', won: true, letter: fr.profile.formWin });
    expect(form.marks.at(-2)).toEqual({ key: 'g1', won: false, letter: fr.profile.formLoss });
    expect(form.summary).toBe(fr.profile.formA11y(9, 1));
  });

  it('shows every game when fewer than ten are finished', () => {
    expect(recentForm({ ...stats, history: history([false, true]) }, fr).marks.map((m) => m.key)).toEqual(['g1', 'g0']);
  });

  it('reads a history row as its place, then the game, its title and its day', () => {
    const title = { id: 'sleeper', rarity: 'rare', participantId: toParticipantId('a') } as const;

    expect(historyEntryLabel({ rank: 1, gameName: 'Skyjo', title, date: '29 oct.' }, fr)).toBe(
      `${fr.common.rankLabel('1er', 'Skyjo')}, Sous-marin, Rare, 29 oct.`
    );
  });

  it('leaves the title out of the row a player earned none in', () => {
    expect(historyEntryLabel({ rank: 2, gameName: 'Yams', title: undefined, date: '26 oct.' }, fr)).toBe(
      `${fr.common.rankLabel('2e', 'Yams')}, 26 oct.`
    );
  });
});
