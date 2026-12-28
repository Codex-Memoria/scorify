import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId } from '@/domain/game/ids';
import type { FinishedGame } from '@/domain/game/types';
import { ProfileRecords } from '@/features/players/components/ProfileRecords';
import type { ProfileRecord } from '@/features/players/utils/profileLabels';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';

function finished(name: string): FinishedGame {
  return finishGame(
    { id: toGameId(name), templateId: null, name, rulesSnapshot: QUICK_RULES, participants: [], rounds: [], status: 'running', startedAt: 0 },
    'manual',
    0
  );
}

const WON = finished('Mille Sabords');
const LOST = finished('Duck & Cover');
const LAST_WIN: ProfileRecord = { label: 'Dernière victoire', sub: 'Mille Sabords', value: '18 nov.', game: WON };
const LAST_LOSS: ProfileRecord = { label: 'Dernière défaite', sub: 'Duck & Cover', value: '5 nov.', game: LOST };
const STREAK: ProfileRecord = { label: 'Série de victoires', sub: 'Record personnel', value: '4' };

async function renderRecords(records: readonly ProfileRecord[], onOpenGame: (game: FinishedGame) => void = () => undefined): Promise<void> {
  await renderApp(<ProfileRecords records={records} onOpenGame={onOpenGame} />);
}

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('profile records', () => {
  it('lists each record on a row of one card: its label and second line, then its value', async () => {
    await renderRecords([LAST_WIN, LAST_LOSS, STREAK]);

    const rows = [LAST_WIN, LAST_LOSS, STREAK].map((record) => screen.getByText(record.label).parent?.parent);
    expect(new Set(rows).size).toBe(3);
    expect(new Set(rows.map((row) => row?.parent)).size).toBe(1);
    expect(rows[0]).toHaveStyle({ flexDirection: 'row' });
    expect(within(screen.getByRole('button', { name: /^Dernière victoire/ })).getByText('18 nov.')).toBeOnTheScreen();
    expect(screen.getByText('Record personnel')).toBeOnTheScreen();
  });

  it('opens the game of a record as a button named in full, and leaves the streak a plain row', async () => {
    const onOpenGame = jest.fn();
    await renderRecords([LAST_WIN, LAST_LOSS, STREAK], onOpenGame);

    await userEvent.press(screen.getByRole('button', { name: 'Dernière défaite, Duck & Cover, 5 nov.' }));

    expect(onOpenGame).toHaveBeenCalledWith(LOST);
    expect(screen.getByRole('button', { name: 'Dernière victoire, Mille Sabords, 18 nov.' })).toBeOnTheScreen();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('keeps the same rows at large text, the label and second line wrapping in their own column', async () => {
    atLargestText();
    await renderRecords([LAST_WIN, STREAK]);

    const label = screen.getByText(LAST_WIN.label);
    expect(label.parent).toHaveStyle({ flex: 1 });
    expect(label.parent?.parent).toHaveStyle({ flexDirection: 'row' });
    expect(label.props.numberOfLines).toBeUndefined();
  });
});
