import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import HomeScreen from '@/features/home/screens/HomeScreen';
import BabyfootSheet from '@/features/round-entry/match/screens/BabyfootSheetScreen';
import SkyjoSheet from '@/features/round-entry/skyjo/screens/SkyjoSheetScreen';
import type { Calculator } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { textsInFixedHeights } from '@/test/fixedHeights';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import { firstOf } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { themeList } from '@/theme/themes';

// screens-smoke.test.tsx reads each route's first render in the default theme; these are the boxes of
// fixed height that only another theme's lettering or a press brings up.

/** Starts a game of Ana and Ben entered with `calculator`, the route pointing at it. */
async function startGame(calculator: Calculator): Promise<void> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: calculator,
    rules: { ...QUICK_RULES, calculator },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('text in boxes of fixed height', () => {
  it.each(themeList.map((th) => th.id))('stays inside the tiles of the home on %s', async (themeId) => {
    await renderInTheme(themeId, <HomeScreen />);

    expect(textsInFixedHeights(screen.toJSON())).toEqual([]);
  });

  it('stays inside the cards of a Skyjo grid', async () => {
    await startGame('skyjo');
    await renderApp(<SkyjoSheet />);

    await userEvent.press(firstOf(screen.getAllByRole('radio', { name: fr.skyjo.byGrid }), 1, 'grid switches')[0]);

    expect(textsInFixedHeights(screen.toJSON())).toEqual([]);
  });

  it('stays inside the chips of a match log', async () => {
    await startGame('babyfoot');
    await renderApp(<BabyfootSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.match.goalA11y('Ana') }));

    expect(textsInFixedHeights(screen.toJSON())).toEqual([]);
  });
});
