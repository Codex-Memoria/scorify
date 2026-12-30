import { describe, expect, it } from '@jest/globals';
import type { GameResult, PlayerStats } from '@/domain/stats/stats';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId } from '@/domain/game/ids';
import fr from '@/i18n/fr';
import { profileFigures, recentForm } from '@/features/players/utils/profileLabels';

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

  it('shows the latest ten games oldest first, wins and losses', () => {
    const results = history([true, false, ...Array.from({ length: 10 }, () => true)]);

    const form = recentForm({ ...stats, history: results }, fr);

    expect(form.marks).toHaveLength(10);
    expect(form.marks.at(-1)).toEqual({ key: 'g0', won: true, letter: fr.profile.formWin });
    expect(form.marks.at(-2)).toEqual({ key: 'g1', won: false, letter: fr.profile.formLoss });
    expect(form.summary).toBe(fr.profile.formA11y(9, 1));
  });
});
