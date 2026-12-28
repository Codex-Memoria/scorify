import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { EndReason, FinishedGame } from '@/domain/game/types';
import {
  endReasonLabel,
  endShortSummary,
  endSummary,
  roundsPlayed,
  shareSubtitle,
  shareWritesPointsUnit,
} from '@/features/play/utils/endScreenLabels';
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

  it('names a game ended by hand', () => {
    expect(endReasonLabel(fr, aGame({}, 'manual'))).toBe(fr.end.reasonManual);
  });
});

describe('shareWritesPointsUnit', () => {
  it('has the shared picture of a finish order write its points with their unit, and no other game', () => {
    expect([{ calculator: 'finishOrder' as const }, { calculator: 'wins' as const }, {}].map(shareWritesPointsUnit)).toEqual([true, false, false]);
  });
});

describe('shareSubtitle', () => {
  it('gives the rounds and the players of a game', () => {
    expect(shareSubtitle(fr, aGame({ a: 1 }))).toBe('1 tour · 3 joueurs');
  });

  it('gives the players alone for a finish order, whose one round says nothing', () => {
    const game = aGame({ a: 1 }, 'finishOrder');
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'finishOrder' } };

    expect(shareSubtitle(fr, ranked)).toBe(fr.common.players(3));
  });
});

describe('endSummary', () => {
  it('gives the game, the rounds played and the minutes taken', () => {
    expect(endSummary(fr, aGame({ a: 30 })).text).toBe('Skyjo · 1 tour · 12 min');
  });

  it('gives a finish order only the game and the minutes taken, its one round telling nothing', () => {
    const game = aGame({ a: 1 }, 'finishOrder');
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'finishOrder' } };

    expect(endSummary(fr, ranked).text).toBe('Skyjo · 12 min');
  });

  it('names the counting of a finish order where the rounds played would be', () => {
    const game = aGame({ a: 1 }, 'finishOrder');
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'finishOrder' } };

    expect(roundsPlayed(fr, ranked)).toBe(fr.rules.countingFinishOrder);
  });

  it('counts a darts game’s rounds as the visits they are', () => {
    const game = aGame({ a: 30 });
    const darts: FinishedGame = { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'darts' } };

    expect(endSummary(fr, darts).text).toBe('Skyjo · 1 volée · 12 min');
  });

  it('leaves the rounds to an end reason that already counts them', () => {
    expect(endSummary(fr, aGame({ a: 30 }, 'maxRounds')).text).toBe('Skyjo · 12 min');
  });

  it.each([
    ['a minute at least', 0, 'Skyjo · 1 tour · 1 min', 'Skyjo · 1 tour · 1 minute'],
    ['minutes under an hour', 59, 'Skyjo · 1 tour · 59 min', 'Skyjo · 1 tour · 59 minutes'],
    ['an hour', 60, 'Skyjo · 1 tour · 1 h 00', 'Skyjo · 1 tour · 1 heure'],
    ['hours and minutes up to 23 h 59', 23 * 60 + 59, 'Skyjo · 1 tour · 23 h 59', 'Skyjo · 1 tour · 23 heures et 59 minutes'],
    ['days and hours from 24 h', 24 * 60, 'Skyjo · 1 tour · 1 j 0 h', 'Skyjo · 1 tour · 1 jour'],
    ['a game left open a week', 11_240, 'Skyjo · 1 tour · 7 j 19 h', 'Skyjo · 1 tour · 7 jours et 19 heures'],
    ['a game left open a month', 30 * 24 * 60, 'Skyjo · 1 tour · 30 j 0 h', 'Skyjo · 1 tour · 30 jours'],
  ])('reads %s, and says the same in words', (_tier, minutes, text, a11y) => {
    expect(endSummary(fr, aGame({ a: 30 }, 'manual', minutes))).toEqual({ text, a11y });
  });
});

describe('endShortSummary', () => {
  it('gives the game and its time alone, written and in words', () => {
    expect(endShortSummary(fr, aGame({ a: 30 }, 'manual', 11_240))).toEqual({
      text: 'Skyjo · 7 j 19 h',
      a11y: 'Skyjo · 7 jours et 19 heures',
    });
  });
});
