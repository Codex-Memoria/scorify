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
  it('says no round was played, alone', () => {
    expect(historyLine(aGame(), name, fr)).toEqual({ status: 'Aucun tour joué', counts: [] });
  });

  it('says the order of a finish order is still to enter before it is placed', () => {
    const ranked = aGame({ rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder' } });

    expect(historyLine(ranked, name, fr)).toEqual({ status: fr.common.noOrder, counts: [] });
  });

  it('counts the players of a finish order, not its one round', () => {
    const ranked = aGame({ rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder' }, rounds: [round(1, 1, 0)] });

    expect(historyLine(ranked, name, fr).counts).toEqual(['2 joueurs']);
  });

  it('gives the state in words, then the table and the rounds', () => {
    expect(historyLine(aGame({ rounds: [round(1, 2400, 10)] }), name, fr)).toEqual({
      status: `Ana mène avec ${fr.format.score(2400)}`,
      counts: ['2 joueurs', '1 tour'],
    });
  });

  it('counts the rounds played in the plural', () => {
    expect(historyLine(aGame({ rounds: [round(1, 20, 20), round(2, 5, 5)] }), name, fr).counts).toEqual(['2 joueurs', '2 tours']);
  });
});

describe('historyLabel', () => {
  it('reads the name, the date, the state and the counts, each set off by a comma and no dot', () => {
    const line = historyLine(aGame({ rounds: [round(1, 30, 10)] }), name, fr);

    expect(historyLabel('Uno', line, '6 nov.')).toBe('Uno, 6 nov., Ana mène avec 30, 2 joueurs, 1 tour');
  });

  it('has no trailing separator before the first round', () => {
    expect(historyLabel('Uno', historyLine(aGame(), name, fr), 'Aujourd’hui')).toBe('Uno, Aujourd’hui, Aucun tour joué');
  });
});
