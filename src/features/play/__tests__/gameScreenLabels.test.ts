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
  it('names the target first', () => {
    expect(gameHeaderLabel(fr, aGame({ targetScore: 100, maxRounds: 5 }))).toBe(fr.game.targetLabel('Skyjo', 100));
  });

  it('names the round limit of a game without a target', () => {
    expect(gameHeaderLabel(fr, aGame({ maxRounds: 5 }))).toBe('Skyjo · 5 tours');
  });

  it('says a game without either ends by hand', () => {
    expect(gameHeaderLabel(fr, aGame({}))).toBe(fr.game.endlessLabel('Skyjo'));
  });

  it('names the counting of a finish order, which ends once everyone is placed', () => {
    expect(gameHeaderLabel(fr, aGame({ calculator: 'finishOrder' }))).toBe(`Skyjo · ${fr.rules.countingFinishOrder}`);
  });
});

describe('podiumLabel', () => {
  it('names the round the podium stands after', () => {
    expect(podiumLabel(fr, aGame({}, [{ a: 1, b: 2 }]))).toBe(fr.roundWords.round.podiumLabel('Skyjo', 1));
  });

  it('keeps the header of a finish order, which has no round to count', () => {
    expect(podiumLabel(fr, aGame({ calculator: 'finishOrder' }))).toBe(gameHeaderLabel(fr, aGame({ calculator: 'finishOrder' })));
  });
});

describe('nextRoundLabel', () => {
  it('names the round to enter', () => {
    expect(nextRoundLabel(fr, aGame({}, [{ a: 1, b: 2 }]), 0)).toBe(fr.roundWords.round.title(2));
  });

  it('asks to enter the order of a finish order, or to resume it once a seat is placed', () => {
    const game = aGame({ calculator: 'finishOrder' });

    expect([nextRoundLabel(fr, game, 0), nextRoundLabel(fr, game, 1)]).toEqual([fr.game.enterOrder, fr.game.resumeOrder]);
  });
});

describe('emptyBoardNote', () => {
  it('says no round was played, whatever the button', () => {
    expect(emptyBoardNote(fr, aGame({}), { buttonLabel: 'Tour 1', placedSeats: 0 })).toBe(fr.roundWords.round.emptyBoard('Tour 1'));
  });

  it('asks to enter the order of a finish order nobody is placed in', () => {
    expect(emptyBoardNote(fr, aGame({ calculator: 'finishOrder' }), { buttonLabel: fr.game.enterOrder, placedSeats: 0 })).toBe(
      fr.game.noOrder(fr.game.enterOrder)
    );
  });

  it('says how many seats are placed in an order begun, and the button that goes on', () => {
    const note = emptyBoardNote(fr, aGame({ calculator: 'finishOrder' }), { buttonLabel: fr.game.resumeOrder, placedSeats: 2 });

    expect(note).toBe(fr.game.orderBegun(2, fr.game.resumeOrder));
    expect(note).toContain('2 joueurs placés');
  });
});

describe('leaderLabel', () => {
  it('shows a dash before the first round', () => {
    expect(leaderLabel(fr, aGame({}), name)).toBe('—');
  });

  it('names the single leader', () => {
    expect(leaderLabel(fr, aGame({}, [{ a: 3, b: 1 }]), name)).toBe('Ana');
  });

  it('says when several seats share the lead', () => {
    expect(leaderLabel(fr, aGame({}, [{ a: 2, b: 2 }]), name)).toBe(fr.common.tie);
  });
});
