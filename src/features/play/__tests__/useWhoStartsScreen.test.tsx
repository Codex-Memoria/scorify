import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { WhoStartsScreenModel, WhoStartsScreenState } from '@/features/play/hooks/useWhoStartsScreen';
import { useWhoStartsScreen } from '@/features/play/hooks/useWhoStartsScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

// The phone's reduce-motion setting, as Reanimated reads it.
let mockReducedMotion = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual<object>('react-native-reanimated'),
  useReducedMotion: () => mockReducedMotion,
}));

/** The coin's flight, and a wait past the draw of two seats, which stops 970 ms after it starts. */
const TOSS_MS = 1400;
const DRAW_MS = 10_000;

beforeEach(async () => {
  resetApp();
  resetRouter();
  jest.useFakeTimers();
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
});

afterEach(() => {
  jest.useRealTimers();
  mockReducedMotion = false;
});

function ready(screen: WhoStartsScreenState): WhoStartsScreenModel {
  if (screen.kind === 'missing') throw new Error('The game of the route is missing');
  return screen;
}

describe('useWhoStartsScreen', () => {
  it('ignores a second toss while the coin flies, then lands on the drawn side', async () => {
    const { result } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    testApp().chance.value = 0.2;
    await act(() => ready(result.current).tossOrDraw());
    testApp().chance.value = 0.9;

    await act(() => ready(result.current).tossOrDraw());
    await act(() => jest.advanceTimersByTime(1400));

    expect(ready(result.current).state).toMatchObject({ coin: 'heads', busy: false });
  });

  it('ignores a second tap that comes before the screen renders again', async () => {
    const { result } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    const { tossOrDraw: toss } = ready(result.current);

    await act(() => {
      testApp().chance.value = 0.2;
      toss();
      testApp().chance.value = 0.9;
      toss();
    });
    await act(() => jest.advanceTimersByTime(1400));

    expect(ready(result.current).state).toMatchObject({ coin: 'heads', busy: false });
  });

  it('lands the coin at once with reduced motion', async () => {
    mockReducedMotion = true;
    const { result } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    testApp().chance.value = 0.2;

    await act(() => ready(result.current).tossOrDraw());
    await act(() => jest.advanceTimersByTime(0));

    expect(ready(result.current).state).toMatchObject({ coin: 'heads', busy: false });
  });

  it('stops the draw on the seat drawn at once with reduced motion, the highlight lit once', async () => {
    mockReducedMotion = true;
    const { result } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).chooseMode('draw'));
    testApp().chance.value = 0.9;

    await act(() => ready(result.current).tossOrDraw());
    await act(() => jest.advanceTimersByTime(0));

    expect(ready(result.current).state).toMatchObject({ highlight: 1, drawn: 1, busy: false });
    expect(testApp().haptics.felt).toEqual(['selection', 'success']);
  });

  it('feels nothing from a toss once the screen is gone', async () => {
    const { result, unmount } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).tossOrDraw());

    await unmount();
    await act(() => jest.advanceTimersByTime(TOSS_MS));

    expect(testApp().haptics.felt).toEqual([]);
  });

  it('feels nothing from a draw once the screen is gone', async () => {
    const { result, unmount } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).chooseMode('draw'));
    await act(() => ready(result.current).tossOrDraw());

    await unmount();
    await act(() => jest.advanceTimersByTime(DRAW_MS));

    expect(testApp().haptics.felt).toEqual([]);
  });

  it('vibrates once, as a success, when the coin lands', async () => {
    const { result } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });

    await act(() => ready(result.current).tossOrDraw());
    expect(testApp().haptics.felt).toEqual([]);
    await act(() => jest.advanceTimersByTime(TOSS_MS));

    expect(testApp().haptics.felt).toEqual(['success']);
  });

  it('ticks at each step of the draw, then vibrates as a success on the seat drawn', async () => {
    const { result } = await renderHook(() => useWhoStartsScreen(), { wrapper: TestProviders });
    await act(() => ready(result.current).chooseMode('draw'));
    testApp().chance.value = 0.9;

    await act(() => ready(result.current).tossOrDraw());
    await act(() => jest.advanceTimersByTime(DRAW_MS));

    // Two seats, two laps, then the second seat: six steps.
    expect(testApp().haptics.felt).toEqual([...Array<string>(6).fill('selection'), 'success']);
  });
});
