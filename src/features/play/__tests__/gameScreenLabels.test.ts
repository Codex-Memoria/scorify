import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { NameOf } from '@/domain/game/participants';
import type { Game, Rules } from '@/domain/game/types';
import { emptyBoardNote, gameHeaderLabel, leaderLabel, nextRoundLabel, podiumLabel } from '@/features/play/utils/gameScreenLabels';
import { toGameId, toParticipantId } from '@/domain/game/ids';

function aGame(rules: Partial<Rules>, rounds: Record<string, number>[] = []): Game {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: { ...QUICK_RULES, ...rules },
    participants: [
      { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
      { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    ],
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    status: 'running',
    startedAt: 0,
  };
}

const name: NameOf = (seat) => seat.guestName ?? '';

describe('gameHeaderLabel', () => {
  it('names the round limit of a game without a target', () => {
    expect(gameHeaderLabel(fr, aGame({ maxRounds: 5 }))).toBe('Skyjo · 5 tours');
  });

  it('calls a target an aim where the highest total wins, and an end where the lowest does', () => {
    expect(gameHeaderLabel(fr, aGame({ targetScore: 100 }))).toBe('Skyjo · objectif 100');
    expect(gameHeaderLabel(fr, aGame({ targetScore: 100, winCondition: 'lowest' }))).toBe('Skyjo · fin à 100');
  });
});

describe('podiumLabel', () => {
  it('keeps the header of a finish order, which has no round to count', () => {
    expect(podiumLabel(fr, aGame({ calculator: 'finishOrder' }))).toBe(gameHeaderLabel(fr, aGame({ calculator: 'finishOrder' })));
  });
});

describe('nextRoundLabel', () => {
  it('names the round to enter', () => {
    expect(nextRoundLabel(fr, aGame({}, [{ a: 1, b: 2 }]), 0)).toBe(fr.roundWords.round.title(2));
  });
});

describe('emptyBoardNote', () => {
  it('asks to enter the order of a finish order nobody is placed in', () => {
    expect(emptyBoardNote(fr, aGame({ calculator: 'finishOrder' }), { buttonLabel: fr.game.enterOrder, placedSeats: 0 })).toBe(
      fr.game.noOrder(fr.game.enterOrder)
    );
  });
});

describe('leaderLabel', () => {
  it('shows a dash before the first round', () => {
    expect(leaderLabel(fr, aGame({}), name)).toBe('—');
  });

  it('names the single leader', () => {
    expect(leaderLabel(fr, aGame({}, [{ a: 3, b: 1 }]), name)).toBe('Ana');
  });
});
