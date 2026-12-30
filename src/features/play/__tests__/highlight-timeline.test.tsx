import { describe, expect, it } from '@jest/globals';
import { renderHook, screen } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { HighlightTimeline } from '@/features/play/components/HighlightTimeline';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { renderApp, TestProviders } from '@/test/render';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { useEndHighlights } from '@/features/play/hooks/useEndHighlights';
import { timelineEntries } from '@/features/play/utils/roundHighlightText';

function game(rounds: Record<string, number>[]): FinishedGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: QUICK_RULES,
    participants: [
      { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
      { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    ],
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    status: 'finished',
    endReason: 'manual',
    endedAt: 0,
    startedAt: 0,
  };
}

/** The timeline the end screen would show for `g`. */
async function timelineOf(g: FinishedGame) {
  const { result } = await renderHook(() => useEndHighlights(g), { wrapper: TestProviders });
  return result.current.timeline;
}

/** Draws the timeline of `g` with no round marked. */
async function renderTimelineOf(g: FinishedGame): Promise<void> {
  await renderApp(<HighlightTimeline rules={g.rulesSnapshot} rows={await timelineOf(g)} selected={undefined} onSelect={() => undefined} />);
}

describe('highlight timeline', () => {
  it('never cuts a round label short, whatever the system text size', async () => {
    await renderTimelineOf(game([{ a: 5 }, { b: 10 }]));
    expect(screen.getByText('Tour 2').props.numberOfLines).toBeUndefined();
  });

  it('leaves out a highlight naming a seat the game does not have, and gives its error to log', () => {
    const { entries, failures } = timelineEntries({
      tr: fr,
      game: game([{ a: 5 }, { b: 10 }]),
      highlights: [
        { id: 'takesLead', participantId: toParticipantId('b'), round: 1 },
        { id: 'newLast', participantId: toParticipantId('ghost'), round: 2 },
      ],
      name: (p) => p.guestName ?? '',
    });
    expect(entries.map((entry) => entry.round)).toEqual([1]);
    expect(failures).toEqual([expect.objectContaining({ message: expect.stringContaining('ghost') })]);
  });

  it('stays hidden when no round stood out', async () => {
    await renderTimelineOf(game([{ a: 5 }]));
    expect(screen.queryByText('Temps forts')).toBeNull();
  });
});
