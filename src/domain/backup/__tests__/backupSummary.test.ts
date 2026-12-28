import { describe, expect, it } from '@jest/globals';
import { backupSummary, createBackup } from '@/domain/backup/backup';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { bySeat } from '@/test/seats';

const game = (id: string): FinishedGame => ({
  id: toGameId(id),
  templateId: null,
  name: 'Test',
  rulesSnapshot: QUICK_RULES,
  participants: [{ id: toParticipantId('a'), guestName: 'Ana', color: 0 }],
  rounds: [{ index: 1, scores: bySeat({ a: 10 }) }],
  status: 'finished',
  endReason: 'manual',
  endedAt: 0,
  startedAt: 1,
});

describe('backupSummary', () => {
  it('counts the players, saved games and games of a file, with its export time', () => {
    const backup = createBackup(
      {
        players: [{ id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 }],
        templates: [{ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Uno', createdAt: 0 }],
        games: [game('g1'), game('g2')],
      },
      42
    );

    expect(backupSummary(backup)).toEqual({ players: 1, templates: 1, games: 2, exportedAt: 42 });
  });
});
