import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { renderHook, screen, userEvent } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { HighlightTimeline } from '@/features/play/components/HighlightTimeline';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { renderApp, TestProviders } from '@/test/render';
import { required } from '@/test/required';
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
  it('lists the highlights under the round they happened in', async () => {
    await renderTimelineOf(game([{ a: 5 }, { b: 10 }]));
    expect(screen.getByText('Temps forts')).toBeOnTheScreen();
    expect(screen.getByText('Tour 2')).toBeOnTheScreen();
    // The draw is seeded by the game's id: always the first of the two texts.
    expect(screen.getByText(required(fr.roundHighlights.takesLead[0], 'a lead text')('Ben', 0))).toBeOnTheScreen();
  });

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

  it('marks the round of a touched highlight, shown selected', async () => {
    const rows = await timelineOf(game([{ a: 5 }, { b: 10 }]));
    const marked: number[] = [];
    await renderApp(<HighlightTimeline rules={QUICK_RULES} rows={rows} selected={1} onSelect={(round) => marked.push(round)} />);
    const row = screen.getByRole('button', { name: /Tour 2/ });

    await userEvent.press(row);

    expect(marked).toEqual([1]);
    expect(row).toBeSelected();
  });

  it('stays hidden when no round stood out', async () => {
    await renderTimelineOf(game([{ a: 5 }]));
    expect(screen.queryByText('Temps forts')).toBeNull();
  });
});
