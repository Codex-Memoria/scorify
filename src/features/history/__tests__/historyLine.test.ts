import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import { participantNamer } from '@/domain/game/participants';
import type { GameRound, RunningGame } from '@/domain/game/types';
import { historyLabel, historyLine } from '@/features/history/utils/historyLine';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const name = participantNamer([], 'supprimé');
const round = (index: number, a: number, b: number): GameRound => ({ index, scores: bySeat({ a, b }) });

function aGame(overrides: Partial<RunningGame> = {}): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Uno',
    rulesSnapshot: QUICK_RULES,
    participants: [
      { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
      { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    ],
    rounds: [],
    status: 'running',
    startedAt: 0,
    ...overrides,
  };
}

describe('historyLine', () => {
  it('counts the players of a finish order, not its one round', () => {
    const ranked = aGame({ rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder' }, rounds: [round(1, 1, 0)] });

    expect(historyLine(ranked, name, fr).counts).toEqual(['2 joueurs']);
  });

  it('counts the teams of a team game, each being one seat', () => {
    const teams = aGame({
      participants: [
        { id: toParticipantId('a'), members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }], color: 0 },
        { id: toParticipantId('b'), members: [{ guestName: 'Ben' }, { guestName: 'Dan' }], color: 1 },
      ],
      rounds: [round(1, 1, 0)],
    });

    expect(historyLine(teams, name, fr).counts).toEqual(['2 équipes', '1 tour']);
  });
});

describe('historyLabel', () => {
  it('has no trailing separator before the first round', () => {
    expect(historyLabel('Uno', historyLine(aGame(), name, fr), 'Aujourd’hui')).toBe('Uno, Aujourd’hui, Aucun tour joué');
  });
});
