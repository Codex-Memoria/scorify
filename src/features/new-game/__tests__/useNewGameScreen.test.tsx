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
  it('sets up a quick game when no saved game is given', async () => {
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });

    expect(result.current.gameName).toBe(fr.newGame.quickName);
    expect(result.current.isFromTemplate).toBe(false);
    expect(result.current.button.reason).toBe(fr.newGame.noPlayers);
  });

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

    it('starts a catalogue game saved without lines on the catalogue sheet, edited rules included', async () => {
      const { result } = await openSaved(beforeLines);

      await act(() => result.current.rulesEdit.setWinCondition('lowest'));

      expect(result.current.rules).toMatchObject({ winCondition: 'lowest', sheetLines: entry.rules.sheetLines });
    });

    it('plays its expansion in this game only, once chosen', async () => {
      const { result } = await openSaved(beforeLines);
      const [saved] = testApp().store.getState().templates;
      await seatGuests(result, ['Ana']);

      await act(() => required(result.current.expansions[0], 'the expansion').choose(true));
      await launchThroughRules(result);

      await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
      const lines = [...(entry.rules.sheetLines ?? []), ...(entry.expansions?.[0]?.lines ?? [])];
      expect(testApp().store.getState().games[0]?.rulesSnapshot.sheetLines).toEqual(lines);
      expect(testApp().store.getState().templates).toEqual([saved]);
    });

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

    it('gets its template, and the game points to it, once the game starts', async () => {
      setParams({ catalogId: 'skyjo' });
      const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
      await seatGuests(result, ['Ana', 'Ben']);

      await launchThroughRules(result);

      await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
      const [template] = testApp().store.getState().templates;
      expect(template).toMatchObject({ catalogId: 'skyjo', name: 'Skyjo' });
      expect(testApp().store.getState().games[0]?.templateId).toBe(template?.id);
    });

    it('plays the adapted rules of the game the user already has, without a second template', async () => {
      const saved = await testApp().services.templates.save({
        ...catalogDraft(required(getCatalogGame('skyjo'), 'Skyjo'), 'fr'),
        name: 'Notre Skyjo',
        targetScore: 50,
      });
      setParams({ catalogId: 'skyjo' });
      const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
      await seatGuests(result, ['Ana', 'Ben']);

      await launchThroughRules(result);

      await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
      expect(result.current.gameName).toBe('Notre Skyjo');
      expect(testApp().store.getState().templates).toEqual([saved]);
      expect(testApp().store.getState().games[0]).toMatchObject({ templateId: saved.id, rulesSnapshot: { targetScore: 50 } });
    });
  });

  it('seats a guest under a free colour', async () => {
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    await act(() => result.current.table.openAdd());
    await act(() => result.current.table.chooseGuest(true));
    await act(() => result.current.table.setDraftName(' Max '));

    await act(() => result.current.table.addPerson());

    await waitFor(() => expect(result.current.table.seats).toEqual([{ guestName: 'Max', color: 0 }]));
    expect(result.current.table.draftName).toBeNull();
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

  it('plays Mille Sabords from the catalogue with its last turn', async () => {
    setParams({ catalogId: 'mille-sabords' });
    const { result } = await renderHook(() => useNewGameScreen(), { wrapper: TestProviders });
    await seatGuests(result, ['Ana', 'Ben']);

    await launchThroughRules(result);

    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(1));
    expect(testApp().store.getState().games[0]?.rulesSnapshot).toMatchObject({ targetScore: 6000, onTarget: 'oneMoreRound' });
    expect(testApp().store.getState().templates[0]).toMatchObject({ catalogId: 'mille-sabords', onTarget: 'oneMoreRound' });
  });
});
