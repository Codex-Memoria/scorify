import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { useRoundHighlight } from '@/features/play/hooks/useRoundHighlight';
import { useLiveGame } from '@/store/selectors';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const NEW_LEADER = /Ben prend la tête|Ben passe devant/;

const seatsOf = (game: Game): readonly [ParticipantId, ParticipantId] => seatIdsOf(game, 2);

/** A duel of Ana and Ben where Ana leads after one round. */
async function startDuel(): Promise<Game> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Duel',
    rules: QUICK_RULES,
    participants: [
      { guestName: 'Ana', color: 0 },
      { guestName: 'Ben', color: 1 },
    ],
  });
  const [a] = seatsOf(game);
  await testApp().services.games.submitRound(game.id, { [a]: 5 });
  return game;
}

/** The highlight of the live game `id`, uncovered unless `visible` says otherwise. */
function renderHighlight(id: GameId, visible = true) {
  return renderHook((props: { visible: boolean }) => useRoundHighlight(useLiveGame(id), props.visible), {
    initialProps: { visible },
    wrapper: TestProviders,
  });
}

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('round highlight', () => {
  it('tells the highlight of a round just played, then hides it', async () => {
    jest.useFakeTimers();
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);
    expect(result.current.shown).toBeUndefined();

    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));
    expect(result.current.shown).toEqual({ id: 'takesLead', text: expect.stringMatching(NEW_LEADER) });

    await act(() => jest.advanceTimersByTime(5000));
    expect(result.current.shown).toBeUndefined();
  });

  it('tells nothing of a deleted round put back, which is no round just played', async () => {
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const played = await testApp().services.games.submitRound(game.id, { [b]: 10 });
    const second = played.rounds[1];
    await testApp().services.games.deleteRound(game.id, 2);
    const { result } = await renderHook(
      (props: { restoring: boolean }) => useRoundHighlight(useLiveGame(game.id), true, { restoring: props.restoring }),
      { initialProps: { restoring: true }, wrapper: TestProviders }
    );

    await act(() => testApp().services.games.restoreRound(game.id, required(second, 'the second round')));

    expect(result.current.shown).toBeUndefined();
  });

  it('hides once closed', async () => {
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));

    await act(() => result.current.close());

    expect(result.current.shown).toBeUndefined();
  });

  it('stays as long as the phone asks for messages that go away on their own', async () => {
    jest.useFakeTimers();
    jest.mocked(AccessibilityInfo.getRecommendedTimeoutMillis).mockResolvedValueOnce(20000);
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));

    await act(() => jest.advanceTimersByTime(19000));
    expect(result.current.shown).toBeDefined();
    await act(() => jest.advanceTimersByTime(1000));
    expect(result.current.shown).toBeUndefined();
  });

  it('keeps showing when the game changes without a new round', async () => {
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));

    await act(() => testApp().services.games.passDeal(game.id));

    expect(result.current.shown).toBeDefined();
  });

  it('hides when the round it tells is corrected', async () => {
    const game = await startDuel();
    const [a, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));

    await act(() => testApp().services.games.submitRound(game.id, { [a]: 1 }, { replaceIndex: 2 }));

    expect(result.current.shown).toBeUndefined();
  });

  it('waits until uncovered before counting its time on screen', async () => {
    jest.useFakeTimers();
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result, rerender } = await renderHighlight(game.id, false);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));
    await act(() => jest.advanceTimersByTime(5000));
    expect(result.current.shown).toBeUndefined();

    await rerender({ visible: true });
    expect(result.current.shown).toBeDefined();
    await act(() => jest.advanceTimersByTime(5000));
    expect(result.current.shown).toBeUndefined();
  });

  it.each<[event: string, happen: (id: GameId) => unknown]>([
    ['the game finishes', (id) => testApp().services.games.finish(id)],
    ['the setting is turned off', () => testApp().services.preferences.set('roundHighlights', 'off')],
  ])('hides when %s', async (_event, happen) => {
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));
    expect(result.current.shown).toBeDefined();

    await act(async () => {
      await happen(game.id);
    });

    expect(result.current.shown).toBeUndefined();
  });

  it('logs once a highlight it cannot tell, and shows nothing', async () => {
    jest.replaceProperty(fr.roundHighlights, 'takesLead', []);
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result, rerender } = await renderHighlight(game.id);
    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));

    await rerender({ visible: true });

    expect(result.current.shown).toBeUndefined();
    expect(testApp().errorLog.count()).toBe(1);
  });

  it('stays quiet when the setting is off', async () => {
    testApp().services.preferences.set('roundHighlights', 'off');
    const game = await startDuel();
    const [, b] = seatsOf(game);
    const { result } = await renderHighlight(game.id);

    await act(() => testApp().services.games.submitRound(game.id, { [b]: 10 }));

    expect(result.current.shown).toBeUndefined();
  });
});
