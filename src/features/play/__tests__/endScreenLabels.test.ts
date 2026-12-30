import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { EndReason, FinishedGame } from '@/domain/game/types';
import { endReasonLabel, endSummary, shareSubtitle } from '@/features/play/utils/endScreenLabels';
import { toGameId, toParticipantId } from '@/domain/game/ids';

const MINUTE_MS = 60_000;

function aGame(scores: Record<string, number>, endReason: EndReason = 'manual', minutes = 12): FinishedGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: { ...QUICK_RULES, targetScore: 100 },
    participants: ['a', 'b', 'c'].map((id, color) => ({ id: toParticipantId(id), guestName: id, color })),
    rounds: [{ index: 1, scores }],
    status: 'finished',
    startedAt: 0,
    endedAt: minutes * MINUTE_MS,
    endReason,
  };
}

describe('endReasonLabel', () => {
  it('names the rule that ended the game', () => {
    expect(endReasonLabel(fr, aGame({}, 'target'))).toBe(fr.end.reasonTarget(100));
    expect(endReasonLabel(fr, aGame({}, 'maxRounds'))).toBe(fr.roundWords.round.reason(1));
    expect(endReasonLabel(fr, aGame({}, 'final'))).toBe(fr.end.reasonFinal);
    expect(endReasonLabel(fr, aGame({}, 'lastStanding'))).toBe(fr.end.reasonLastStanding);
    expect(endReasonLabel(fr, aGame({}, 'finishOrder'))).toBe(fr.end.reasonFinishOrder);
  });

  it('says a darts game limited in visits ended once each player threw them', () => {
    const game = aGame({}, 'maxRounds');
    const darts: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'darts', darts: { visits: 10 } } };

    expect(endReasonLabel(fr, darts)).toBe('Fin détectée · 10 volées par joueur');
  });
});

describe('shareSubtitle', () => {
  it('gives the players alone for a finish order, whose one round says nothing', () => {
    const game = aGame({ a: 1 }, 'finishOrder');
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'finishOrder' } };

    expect(shareSubtitle(fr, ranked)).toBe(fr.common.players(3));
  });
});

describe('endSummary', () => {
  it('counts a darts game’s rounds as the visits they are', () => {
    const game = aGame({ a: 30 });
    const darts: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'darts' } };

    expect(endSummary(fr, darts).text).toBe('Skyjo · 1 volée · 12 min');
  });

  it('leaves the rounds to an end reason that already counts them', () => {
    expect(endSummary(fr, aGame({ a: 30 }, 'maxRounds')).text).toBe('Skyjo · 12 min');
  });
});
