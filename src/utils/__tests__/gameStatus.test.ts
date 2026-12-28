import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { QUICK_RULES } from '@/domain/game/scoring';
import { participantNamer } from '@/domain/game/participants';
import { finishGame } from '@/domain/game/lifecycle';
import type { GameRound, Participant, RunningGame } from '@/domain/game/types';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { bySeat } from '@/test/seats';
import { gameStatus, idleStatus } from '@/utils/gameStatus';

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
  it('says nothing before the first round', () => {
    expect(gameStatus(aGame(), name, fr)).toBeUndefined();
  });

  it('names the leader of a game in progress with the leading total', () => {
    expect(gameStatus(aGame({ rounds: [round(1, 2400, 10)] }), name, fr)).toBe(`Ana mène avec ${fr.format.score(2400)}`);
  });

  it('says a tie at the top of a game in progress without making it lead', () => {
    expect(gameStatus(aGame({ rounds: [round(1, 60, 60)] }), name, fr)).toBe('Égalité à 60');
  });

  it('names the winner of a finished game with the winning total', () => {
    const game = finishGame(aGame({ rounds: [round(1, 10, 30), round(2, 0, 19)] }), 'manual', 0);

    expect(gameStatus(game, name, fr)).toBe('Ben gagne avec 49');
  });

  it('says a tie at the top of a finished game', () => {
    expect(gameStatus(finishGame(aGame({ rounds: [round(1, 60, 60)] }), 'manual', 0), name, fr)).toBe('Égalité à 60');
  });

  it('names a team, by its players, with no verb to agree', () => {
    const running = aGame({ participants: TEAM_SEATS, rounds: [round(1, 25, 10)] });

    expect(gameStatus(running, name, fr)).toBe('En tête : Camille & Léa avec 25');
    expect(gameStatus(finishGame(running, 'manual', 0), name, fr)).toBe('Victoire : Camille & Léa avec 25');
  });

  it.each(['Les Rouges', 'Équipe 1'])('names a team called « %s » the same way, singular or plural', (teamName) => {
    const named: Participant = { id: toParticipantId('a'), members: [{ guestName: 'Camille' }, { guestName: 'Léa' }], teamName, color: 0 };
    const game = aGame({ participants: [named, ...TEAM_SEATS.slice(1)], rounds: [round(1, 25, 10)] });

    expect(gameStatus(game, name, fr)).toBe(`En tête : ${teamName} avec 25`);
    expect(gameStatus(finishGame(game, 'manual', 0), name, fr)).toBe(`Victoire : ${teamName} avec 25`);
  });

  it('reads the leading total where the lowest wins', () => {
    const game = aGame({ rulesSnapshot: { ...QUICK_RULES, winCondition: 'lowest' }, rounds: [round(1, 12, 30)] });

    expect(gameStatus(game, name, fr)).toBe('Ana mène avec 12');
  });
});

describe('idleStatus', () => {
  it('says no round was played', () => {
    expect(idleStatus(fr, aGame())).toBe(fr.roundWords.round.none);
  });

  it('says a finish order is still to enter', () => {
    const ranked = aGame({ rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder' } });

    expect(idleStatus(fr, ranked)).toBe(fr.common.noOrder);
  });
});

describe('gameStatus of a Mölkky game ended by its last player in', () => {
  const miss = molkkyThrow;
  const pair = finishGame(aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']), 'lastStanding', 1);

  it('names the survivor as the winner, not a tie', () => {
    expect(gameStatus(pair, name, fr)).toBe(fr.common.wins('b', 0));
  });
});
