import { describe, expect, it } from '@jest/globals';
import { finishedGamesByPlayer } from '@/domain/stats/playerGames';
import { QUICK_RULES } from '@/domain/game/scoring';
import { playerStats } from '@/domain/stats/stats';
import { finishGame } from '@/domain/game/lifecycle';
import type { Game, Participant, RunningGame } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';

function game(id: string, status: Game['status'], participants: Participant[], scores: number[] = []): Game {
  const running: RunningGame = {
    id: toGameId(id),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: QUICK_RULES,
    participants,
    rounds: [{ index: 1, scores: Object.fromEntries(participants.map((p, i) => [p.id, scores[i] ?? 0])) }],
    status: 'running',
    startedAt: 0,
  };
  return status === 'finished' ? finishGame(running, 'manual', 1) : running;
}

const duel = game('g1', 'finished', [
  { id: toParticipantId('s1'), playerId: toPlayerId('ana'), color: 0 },
  { id: toParticipantId('s2'), playerId: toPlayerId('ben'), color: 1 },
]);
const teams = game('g2', 'finished', [
  { id: toParticipantId('s1'), color: 0, members: [{ playerId: toPlayerId('ana') }, { guestName: 'Cléo' }] },
  { id: toParticipantId('s2'), guestName: 'Dan', color: 1 },
]);
const running = game('g3', 'running', [{ id: toParticipantId('s1'), playerId: toPlayerId('ben'), color: 0 }]);

describe('finishedGamesByPlayer', () => {
  it('lists the finished games of each registered player, as a team member too', () => {
    const byPlayer = finishedGamesByPlayer([duel, teams, running]);
    expect(byPlayer.get(toPlayerId('ana'))).toEqual([duel, teams]);
    expect(byPlayer.get(toPlayerId('ben'))).toEqual([duel]);
    expect([...byPlayer.keys()]).toEqual(['ana', 'ben']);
  });

  it('gives each player the same stats as their whole history does', () => {
    const won = game(
      'g4',
      'finished',
      [
        { id: toParticipantId('s1'), playerId: toPlayerId('ben'), color: 0 },
        { id: toParticipantId('s2'), playerId: toPlayerId('ana'), color: 1 },
      ],
      [40, 10]
    );
    const history = [duel, teams, running, won];
    const byPlayer = finishedGamesByPlayer(history);
    for (const playerId of [toPlayerId('ana'), toPlayerId('ben')]) {
      expect(playerStats(byPlayer.get(playerId) ?? [], playerId)).toEqual(playerStats(history, playerId));
    }
  });
});
