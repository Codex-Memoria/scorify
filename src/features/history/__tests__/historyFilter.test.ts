import { describe, expect, it } from '@jest/globals';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { PlayerId } from '@/domain/game/ids';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { playedGameKey } from '@/domain/game/playedGameKey';
import type { FinishedGame, Game, Participant, RunningGame } from '@/domain/game/types';
import type { HistoryGameChoice } from '@/features/history/utils/historyFilter';
import { filterGames, historyChoices, isFiltering } from '@/features/history/utils/historyFilter';

const ana = toPlayerId('ana');
const ben = toPlayerId('ben');
/** 15 October 2026 at noon, local time: the history is read then. */
const NOW_MS = new Date(2026, 9, 15, 12).getTime();

const solo = (playerId: PlayerId, color: number): Participant => ({ id: toParticipantId(playerId), playerId, color });

function aRunningGame(id: string, name: string, startedAt: Date, participants: readonly Participant[] = [solo(ana, 0)]): RunningGame {
  return {
    id: toGameId(id),
    templateId: toTemplateId('saved'),
    name,
    rulesSnapshot: QUICK_RULES,
    participants: [...participants],
    rounds: [],
    status: 'running',
    startedAt: startedAt.getTime(),
  };
}

function aFinishedGame(id: string, name: string, endedAt: Date, participants: readonly Participant[] = [solo(ana, 0)]): FinishedGame {
  return finishGame(aRunningGame(id, name, new Date(0), participants), 'manual', endedAt.getTime());
}

const idsOf = (games: readonly Game[]): string[] => games.map((g) => g.id);

/** The choice of the games told by their name, as the games without a catalogue entry are. */
const namedChoice = (name: string): HistoryGameChoice => ({ gameKey: playedGameKey({ templateId: toTemplateId('saved'), name }), name });

describe('isFiltering', () => {
  it.each([{ period: 'month' }, { period: 'all', game: namedChoice('Uno') }, { period: 'all', playerId: ben }] as const)(
    'is true once %j narrows the games',
    (filter) => {
      expect(isFiltering(filter)).toBe(true);
    }
  );
});

describe('filterGames', () => {
  describe('for games in progress', () => {
    const thisMonth = aRunningGame('now', 'Uno', new Date(2026, 9, 10));

    it('filters running and finished games by the same rules', () => {
      const games = [thisMonth, aFinishedGame('done-now', 'Uno', new Date(2026, 9, 1)), aFinishedGame('done-old', 'Uno', new Date(2025, 0, 1))];

      expect(idsOf(filterGames(games, { period: 'year' }, NOW_MS))).toEqual(['now', 'done-now']);
    });
  });
});

describe('historyChoices', () => {
  it('offers the game names and the registered players, most played first', () => {
    const games = [
      aFinishedGame('1', 'Uno', new Date(2026, 9, 1), [solo(ana, 0)]),
      aFinishedGame('2', 'Skyjo', new Date(2026, 9, 2), [solo(ben, 0)]),
      aFinishedGame('3', 'Skyjo', new Date(2026, 9, 3), [solo(ben, 0), { id: toParticipantId('g'), guestName: 'Max', color: 1 }]),
    ];

    expect(historyChoices(games)).toEqual({ games: [namedChoice('Skyjo'), namedChoice('Uno')], playerIds: [ben, ana] });
  });
});
