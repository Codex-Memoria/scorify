import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { finishGame } from '@/domain/game/lifecycle';
import type { FinishedGame } from '@/domain/game/types';
import { ReplayCard } from '@/features/home/components/ReplayCard';
import fr from '@/i18n/fr';
import { aGame } from '@/test/aGame';
import { renderInTheme } from '@/test/renderInTheme';
import { resetApp } from '@/test/testApp';

const SKYJO = finishGame(aGame({ name: 'Skyjo', guests: ['Ana', 'Ben'] }), 'manual', 1);
const NAME = fr.home.replayA11y('Skyjo', 'Ana et Ben');

beforeEach(() => {
  resetApp();
});

describe('replay card', () => {
  it('offers the game again on a press', async () => {
    const replayed: FinishedGame[] = [];
    await renderInTheme('classic', <ReplayCard game={SKYJO} onReplay={(game) => replayed.push(game)} />);

    await userEvent.press(screen.getByRole('button', { name: NAME }));

    expect(replayed).toEqual([SKYJO]);
  });
});
