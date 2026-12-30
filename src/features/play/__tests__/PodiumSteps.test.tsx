import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { podiumSlotsOf } from '@/test/podiumSlots';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { PodiumStage } from '@/features/play/components/PodiumStage';
import { PodiumSteps } from '@/features/play/components/PodiumSteps';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';
import fr from '@/i18n/fr';
import { renderInTheme } from '@/test/renderInTheme';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const game: FinishedGame = {
  id: toGameId('g'),
  templateId: null,
  name: 'Skyjo',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    { id: toParticipantId('c'), guestName: 'Cléo', color: 2 },
    { id: toParticipantId('d'), guestName: 'Dan', color: 3 },
    { id: toParticipantId('e'), guestName: 'Eva', color: 4 },
  ],
  rounds: [{ index: 1, scores: bySeat({ a: 30, b: 20, c: 10, d: 5, e: 1 }) }],
  status: 'finished',
  endReason: 'manual',
  endedAt: 0,
  startedAt: 0,
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('podium steps', () => {
  it('tags a guest after the podium as one, and no saved player', async () => {
    const mixed: FinishedGame = {
      ...game,
      participants: game.participants.map((p) => (p.id === toParticipantId('d') ? { id: p.id, playerId: toPlayerId('gone'), color: p.color } : p)),
    };
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(mixed), mixed.rulesSnapshot)} />);

    expect(screen.getAllByText(new RegExp(`^· ${fr.common.guest}$`))).toHaveLength(1);
  });

  it('marks the leader, with each other seat’s gap to the first place', async () => {
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);

    expect(screen.getByText(fr.game.leading)).toBeOnTheScreen();
    for (const gap of ['10 pts derrière', '20 pts derrière', '25 pts derrière', '29 pts derrière']) {
      expect(screen.getByText(gap)).toBeOnTheScreen();
    }
  });

  describe('with fewer than three seats', () => {
    /** The three slots of the stage's row, found from the step of `label`. */
    const slotsOf = (label: string) => podiumSlotsOf(screen.getByLabelText(label));

    it('leaves the places of a lone seat clear, the rule being for a podium of two', async () => {
      const lone: FinishedGame = { ...game, participants: game.participants.slice(0, 1), rounds: [{ index: 1, scores: bySeat({ a: 30 }) }] };
      await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(lone), lone.rulesSnapshot)} phase="final" />);

      expect(slotsOf('1er : Ana').some((slot) => slot.props['aria-hidden'] === true)).toBe(false);
    });
  });
});
