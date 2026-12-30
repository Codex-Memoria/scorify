import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import { participantNamer } from '@/domain/game/participants';
import { finishGame } from '@/domain/game/lifecycle';
import type { GameRound, Participant, RunningGame } from '@/domain/game/types';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';
import { gameStatus } from '@/utils/gameStatus';

const name = participantNamer([], 'supprimé');
const round = (index: number, a: number, b: number): GameRound => ({ index, scores: bySeat({ a, b }) });
const SOLO_SEATS: readonly Participant[] = [
  { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
  { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
];
const TEAM_SEATS: readonly Participant[] = [
  { id: toParticipantId('a'), members: [{ guestName: 'Camille' }, { guestName: 'Léa' }], color: 0 },
  { id: toParticipantId('b'), members: [{ guestName: 'Ben' }, { guestName: 'Zoé' }], color: 1 },
];

function aGame(overrides: Partial<RunningGame> = {}): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Uno',
    rulesSnapshot: QUICK_RULES,
    participants: SOLO_SEATS,
    rounds: [],
    status: 'running',
    startedAt: 0,
    ...overrides,
  };
}

describe('gameStatus', () => {
  it('names a team, by its players, with no verb to agree', () => {
    const running = aGame({ participants: TEAM_SEATS, rounds: [round(1, 25, 10)] });

    expect(gameStatus(running, name, fr)).toBe('En tête : Camille & Léa avec 25');
    expect(gameStatus(finishGame(running, 'manual', 0), name, fr)).toBe('Victoire : Camille & Léa avec 25');
  });
});
