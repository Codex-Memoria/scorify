import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Dimensions } from 'react-native';
import { screen } from '@testing-library/react-native';
import { ProfileHistory } from '@/features/players/components/ProfileHistory';
import type { ProfileHistoryProps } from '@/features/players/components/ProfileHistory';
import type { HistoryEntry } from '@/features/players/hooks/usePlayerProfileScreen';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { RunningGame } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';

const ANA = toParticipantId('a');
const DATE = fr.format.relativeDay(0, 0);

/** The player's finished game `name`, taking `rank` place, with a title when `titled`. */
function entry(name: string, rank: number, titled: boolean): HistoryEntry {
  const running: RunningGame = {
    id: toGameId(name),
    templateId: null,
    name,
    rulesSnapshot: QUICK_RULES,
    participants: [{ id: ANA, guestName: 'Ana', color: 0 }],
    rounds: [],
    status: 'running',
    startedAt: 0,
  };
  const title = titled ? ({ id: 'sleeper', rarity: 'rare', participantId: ANA } as const) : undefined;
  return { game: finishGame(running, 'manual', 0), rank, hasWon: rank === 1, title };
}

function historyProps(results: readonly HistoryEntry[]): ProfileHistoryProps {
  return {
    results,
    canExpand: false,
    isExpanded: false,
    onToggle: () => undefined,
    hasMore: false,
    onShowMore: () => undefined,
    onOpenGame: () => undefined,
    nowMs: 0,
  };
}

const FIRST = entry('7 Wonders', 1, true);
const TENTH = entry('Yams', 10, false);

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('profile history', () => {
  it('writes each place whole on one line', async () => {
    atLargestText();
    await renderApp(<ProfileHistory {...historyProps([FIRST, TENTH])} />);

    expect(screen.getByText(fr.format.ordinal(1)).props.numberOfLines).toBe(1);
    expect(screen.getByText(fr.format.ordinal(10)).props.numberOfLines).toBe(1);
  });

  it('sizes the place column on an unseen two-digit place, so it follows the text size', async () => {
    atLargestText();
    await renderApp(<ProfileHistory {...historyProps([FIRST])} />);

    const sizer = screen.getByText(fr.format.ordinal(10), { includeHiddenElements: true });

    expect(sizer.props['aria-hidden']).toBe(true);
    expect(screen.queryByText(fr.format.ordinal(10))).toBeNull();
  });

  it('names a row by its place, game, title and day, without the unseen place', async () => {
    await renderApp(<ProfileHistory {...historyProps([FIRST])} />);

    expect(screen.getByRole('button', { name: `${fr.common.rankLabel('1er', '7 Wonders')}, Sous-marin, Rare, ${DATE}` })).toBeOnTheScreen();
  });

  it('carries no « Nouveau » badge on a title: only the end screen’s sheet marks a first one', async () => {
    await renderApp(<ProfileHistory {...historyProps([FIRST])} />);

    expect(screen.queryByText(fr.end.detail.newTitle)).not.toBeOnTheScreen();
  });

  it('lets the title line wrap instead of cutting it short', async () => {
    atLargestText();
    await renderApp(<ProfileHistory {...historyProps([FIRST])} />);

    expect(screen.getByText(`${fr.titles.names.sleeper} · ${fr.titles.rarity.rare}`).props.numberOfLines).toBeUndefined();
  });

  it('puts the date beside the game at the regular text size', async () => {
    await renderApp(<ProfileHistory {...historyProps([FIRST])} />);

    expect(screen.getByText(DATE).parent).not.toBe(screen.getByText('7 Wonders').parent);
  });

  it.each([
    ['large', () => jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 360, height: 740, scale: 3, fontScale: 1.3 })],
    ['largest', atLargestText],
  ])('puts the date under the game at the %s text tier, where the title would be cut', async (_tier, setTextSize) => {
    setTextSize();
    await renderApp(<ProfileHistory {...historyProps([FIRST])} />);

    expect(screen.getByText(DATE).parent).toBe(screen.getByText('7 Wonders').parent);
  });
});
