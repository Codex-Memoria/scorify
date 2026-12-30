import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { catalogDraft, getCatalogGame } from '@/catalog/entries';
import fr from '@/i18n/fr';
import { required } from '@/test/required';
import { useNewGameScreen } from '@/features/new-game/hooks/useNewGameScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
  setParams({});
});

type Setup = { readonly current: ReturnType<typeof useNewGameScreen> };

/** Goes on to the rules, due before a first game, then starts the game from them. */
async function launchThroughRules(result: Setup): Promise<void> {
  await act(() => result.current.button.press());
  await waitFor(() => expect(result.current.step).toBe('rules'));
  await act(() => result.current.button.press());
}

/** Seats guests of these names. */
async function seatGuests(result: Setup, names: readonly string[]): Promise<void> {
  for (const [i, name] of names.entries()) {
    await act(() => result.current.table.openAdd());
    await act(() => result.current.table.chooseGuest(true));
    await act(() => result.current.table.setDraftName(name));
    await act(() => result.current.table.addPerson());
    await waitFor(() => expect(result.current.table.seats).toHaveLength(i + 1));
  }
}

describe('useNewGameScreen', () => {
  it('refuses to launch a quick finish order with one player, which needs two to place against each other, and launches with two', async () => {
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    await act(() => result.current.rulesEdit.setCounting('finishOrder'));
    await seatGuests(result, ['Ana', 'Ben']);
    expect(result.current.button.reason).toBeUndefined();

    await act(() => result.current.table.removeGuest(required(result.current.table.seats[1], 'the second seat')));

    expect(result.current.button.reason).toBe(fr.newGame.tooFew(2));
  });

  it('builds each of two quick changes of the rules on the one before', async () => {
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    await act(() => result.current.rulesEdit.setRoundLimit(3));
    const { rulesEdit } = result.current;

    await act(() => {
      rulesEdit.stepRoundLimit(1);
      rulesEdit.stepRoundLimit(1);
      rulesEdit.setWinCondition('lowest');
    });

    expect(result.current.rules).toMatchObject({ maxRounds: 5, winCondition: 'lowest' });
  });

  describe('of a saved game counted line by line', () => {
    const entry = required(getCatalogGame('harmonies'), 'the catalogue game');
    const { sheetLines: _lines, ...beforeLines } = catalogDraft(entry, 'fr');

    async function openSaved(draft: Parameters<ReturnType<typeof testApp>['services']['templates']['save']>[0]) {
      const template = await testApp().services.templates.save(draft);
      setParams({ templateId: template.id });

      return renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    }

    it('keeps one total for a game whose lines the user removed', async () => {
      const { result } = await openSaved({ ...beforeLines, sheetLines: [] });

      expect(result.current.rules.sheetLines).toEqual([]);
    });
  });

  describe('of a catalogue game', () => {
    it('starts from its name and its default rules, with no template', async () => {
      setParams({ catalogId: 'skyjo' });

      const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });

      expect(result.current.gameName).toBe('Skyjo');
      expect(result.current.isFromTemplate).toBe(true);
      expect(result.current.rules).toMatchObject({ winCondition: 'lowest', targetScore: 100 });
      expect(testApp().store.getState().templates).toEqual([]);
    });
  });

  it('refuses a second guest of the same name', async () => {
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    for (const name of ['Max', 'max']) {
      await act(() => result.current.table.openAdd());
      await act(() => result.current.table.chooseGuest(true));
      await act(() => result.current.table.setDraftName(name));
      await act(() => result.current.table.addPerson());
    }

    await waitFor(() => expect(result.current.table.draftName).toBe('max'));
    expect(result.current.table.seats).toHaveLength(1);
  });

  it('plays the quick game under the end chosen once a target is set', async () => {
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    await seatGuests(result, ['Ana']);
    await act(() => result.current.rulesEdit.addTarget());
    await act(() => result.current.rulesEdit.setTargetEnd('oneMoreRound'));

    await launchThroughRules(result);

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    expect(testApp().store.getState().games[0]?.rulesSnapshot).toMatchObject({ targetScore: 1000, onTarget: 'oneMoreRound' });
  });
});
