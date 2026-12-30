import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen } from '@testing-library/react-native';
import type { ParticipantId } from '@/domain/game/ids';
import type { BabyfootVariants } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useBabyfootSheetScreen } from '@/features/round-entry/match/hooks/useBabyfootSheetScreen';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { firstOf } from '@/test/required';
import { shown } from '@/test/sheets';

async function openGame(names: readonly string[], babyfoot?: BabyfootVariants): Promise<readonly ParticipantId[]> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Baby-foot',
    rules: { ...QUICK_RULES, calculator: 'babyfoot', ...(babyfoot && { babyfoot }) },
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return game.participants.map((p) => p.id);
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useBabyfootSheetScreen', () => {
  it('has no sheet for a game of three seats', async () => {
    await openGame(['Ana', 'Ben', 'Cléo']);

    const { result } = await renderHook(() => useBabyfootSheetScreen(), { wrapper: TestProviders });

    expect(result.current).toMatchObject({ unavailable: 'wrongSheet' });
  });

  it('names the event it takes back, and leaves the other side’s events alone', async () => {
    const [ana, ben] = firstOf(await openGame(['Ana', 'Ben'], { demi: 'pending' }), 2, 'sides');
    const { result } = await renderHook(() => useBabyfootSheetScreen(), { wrapper: TestProviders });
    expect(shown(result.current).undoLabel).toBeUndefined();
    await act(() => shown(result.current).scoreDemi(ana));
    await act(() => shown(result.current).scoreGoal(ben));
    expect(shown(result.current).undoLabel).toBe(fr.round.undoNamed(fr.match.eventNames.goal, 'Ben'));

    await act(() => shown(result.current).undoLast());

    expect(shown(result.current).undoLabel).toBe(fr.round.undoNamed(fr.match.eventNames.demi, 'Ana'));
    expect(shown(result.current).sides.map((s) => s.goals)).toEqual([0, 0]);
    expect(shown(result.current).pendingText).toEqual(expect.any(String));
  });

  it('keeps a demi in suspense until the next goal, which takes it with its own point', async () => {
    const [ana, ben] = firstOf(await openGame(['Ana', 'Ben'], { demi: 'pending' }), 2, 'sides');
    const { result } = await renderHook(() => useBabyfootSheetScreen(), { wrapper: TestProviders });

    await act(() => shown(result.current).scoreDemi(ana));
    expect(shown(result.current).sides.map((s) => s.goals)).toEqual([0, 0]);
    expect(shown(result.current).pendingText).toEqual(expect.any(String));

    await act(() => shown(result.current).scoreGoal(ben));
    expect(shown(result.current).sides.map((s) => s.goals)).toEqual([0, 2]);
    expect(shown(result.current).pendingText).toBeUndefined();
    expect(shown(result.current).log.map((entry) => entry.letter)).toEqual(['A½', 'B']);
  });

  it('takes a point off the side that suffers a gamelle, never below 0', async () => {
    const [ana] = firstOf(await openGame(['Ana', 'Ben'], { gamelle: true }), 2, 'sides');
    const { result } = await renderHook(() => useBabyfootSheetScreen(), { wrapper: TestProviders });

    await act(() => shown(result.current).scoreGamelle(ana));
    await act(() => shown(result.current).scoreGoal(ana));
    await act(() => shown(result.current).scoreGamelle(ana));

    expect(shown(result.current).sides.map((s) => s.goals)).toEqual([0, 0]);
    expect(shown(result.current).log.map((entry) => entry.letter)).toEqual(['A−', 'A', 'A−']);
  });

  it('closes no match when its only goal is taken back just before the main button', async () => {
    const [ana] = firstOf(await openGame(['Ana', 'Ben']), 1, 'sides');
    const { result } = await renderHook(() => useBabyfootSheetScreen(), { wrapper: TestProviders });
    await act(() => shown(result.current).scoreGoal(ana));
    const { undoLast, validate } = shown(result.current);

    await act(async () => {
      undoLast();
      validate();
    });

    expect(screen.queryByText(fr.match.stopTitle)).toBeNull();
  });
});
