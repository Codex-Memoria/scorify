import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, screen } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { WinCondition } from '@/domain/game/types';
import { useUnoSheetScreen } from '@/features/round-entry/uno/hooks/useUnoSheetScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { shown } from '@/test/sheets';

async function renderSheet(winCondition: WinCondition, calculator: 'uno' | 'unoFlip' = 'uno') {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Uno',
    rules: { ...QUICK_RULES, winCondition, calculator },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  const hook = await renderHook(() => useUnoSheetScreen(), { wrapper: TestProviders });
  return {
    ...hook,
    ids: seatIdsOf(game, 2),
  };
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useUnoSheetScreen', () => {
  it('asks who went out, then for the hands left', async () => {
    const { result, ids } = await renderSheet('highest');
    expect(shown(result.current).hint).toBe('Qui a vidé sa main\u202F? Touche «\u00A0A fini\u202F?\u00A0» sur sa carte.');

    await act(() => shown(result.current).pickOut(ids[0]));

    expect(shown(result.current).hint).toBe(fr.uno.hintHands);
    expect(shown(result.current).canValidate).toBe(true);
  });

  it('gives the player who went out the points left in the other hands', async () => {
    const { result, ids } = await renderSheet('highest');
    await act(() => shown(result.current).pickOut(ids[0]));

    await act(() => shown(result.current).addCard(ids[1], 'skip'));

    expect(shown(result.current).seats.map((s) => s.score)).toEqual([20, 0]);
    expect(shown(result.current).seats[1]?.summary).toBe('1 carte · 20 points en main');
  });

  it('says what a hand holds after each card pressed, as no live region shows it', async () => {
    const { result, ids } = await renderSheet('highest');
    const said = heardAnnouncements();

    await act(() => shown(result.current).addCard(ids[1], 'skip'));
    await act(() => shown(result.current).removeCard(ids[1], 0));

    expect(said).toEqual([fr.common.labelled('Ben', fr.uno.handSummary(1, 20)), fr.common.labelled('Ben', fr.uno.emptyHand)]);
  });

  it('has no side to pick for plain Uno', async () => {
    const { result } = await renderSheet('highest');

    expect(shown(result.current).side).toBeUndefined();
  });

  it('starts Uno Flip on its light side', async () => {
    const { result } = await renderSheet('highest', 'unoFlip');

    expect(shown(result.current).side).toBe('light');
  });

  it('counts a card entered just before the main button, though the sheet is not drawn again in between', async () => {
    const { result, ids } = await renderSheet('highest');
    await act(() => shown(result.current).pickOut(ids[0]));
    const { addCard, validate } = shown(result.current);

    await act(async () => {
      addCard(ids[1], 7);
      validate();
    });

    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ids[0]]: 7, [ids[1]]: 0 });
  });

  it('says the whole hand after two cards pressed before the sheet is drawn again', async () => {
    const said = heardAnnouncements();
    const { result, ids } = await renderSheet('highest');
    const { addCard } = shown(result.current);

    await act(() => {
      addCard(ids[1], 7);
      addCard(ids[1], 5);
    });

    expect(said.at(-1)).toBe(fr.common.labelled('Ben', fr.uno.handSummary(2, 12)));
  });

  it('asks before the deck turns when a card was entered just before', async () => {
    const { result, ids } = await renderSheet('highest', 'unoFlip');
    const { addCard, flipTo } = shown(result.current);

    await act(async () => {
      addCard(ids[1], 7);
      flipTo('dark');
    });

    expect(screen.getByText(fr.uno.sideChangeTitle)).toBeOnTheScreen();
    expect(shown(result.current).side).toBe('light');
  });

  it('counts a card of the side turned to just before the main button', async () => {
    const said = heardAnnouncements();
    const { result, ids } = await renderSheet('highest', 'unoFlip');
    await act(() => shown(result.current).pickOut(ids[0]));
    const { flipTo, addCard, validate } = shown(result.current);

    await act(async () => {
      flipTo('dark');
      addCard(ids[1], 'skipEveryone');
      validate();
    });

    expect(said.at(-1)).toBe(fr.common.labelled('Ben', fr.uno.handSummary(1, 30)));
    expect(testApp().store.getState().games[0]?.rounds[0]?.scores).toEqual({ [ids[0]]: 30, [ids[1]]: 0 });
  });
});
