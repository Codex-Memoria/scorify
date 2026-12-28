import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useGameGuideScreen } from '@/features/library/hooks/useGameGuideScreen';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { allowUsage, usageSent } from '@/test/usageSent';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('game guide', () => {
  it('reads out the default rules a catalogue game sets, and leaves out those it does not', async () => {
    setParams({ catalogId: 'skyjo' });
    const { result } = await renderHook(() => useGameGuideScreen(), { wrapper: TestProviders });
    const rules = result.current.guide?.rules ?? [];

    expect(rules).toContainEqual({ label: fr.template.winCondition, value: fr.rules.lowestOption });
    expect(rules).toContainEqual({ label: fr.template.target, value: '100' });
    expect(rules).toContainEqual({ label: fr.template.negative, value: fr.guide.yes });
    expect(rules).toContainEqual({ label: fr.template.players, value: '2 – 8' });
    expect(rules.map((line) => line.label)).not.toContain(fr.roundWords.round.countLabel);
  });

  it('has no guide for a game made by hand since deleted', async () => {
    setParams({ templateId: 'gone' });
    const { result } = await renderHook(() => useGameGuideScreen(), { wrapper: TestProviders });

    expect(result.current.guide).toBeUndefined();
    expect(result.current.sendFeedback).toBeUndefined();

    await act(() => {
      result.current.play();
      result.current.editRules();
    });

    expect(router.replace).not.toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('tells that the guide of a catalogue game was opened, then that its play button was pressed', async () => {
    allowUsage(testApp());
    setParams({ catalogId: 'skyjo' });
    const { result, rerender } = await renderHook(() => useGameGuideScreen(), { wrapper: TestProviders });
    await rerender(undefined);

    expect(usageSent(testApp())).toEqual([['guide_opened', { game: 'skyjo', from: 'library' }]]);

    await act(() => result.current.play());

    expect(usageSent(testApp()).at(-1)).toEqual(['guide_played', { game: 'skyjo' }]);
  });

  it('tells apart the rules looked up during a game', async () => {
    allowUsage(testApp());
    setParams({ catalogId: 'skyjo', rulesOnly: '1' });

    await renderHook(() => useGameGuideScreen(), { wrapper: TestProviders });

    expect(usageSent(testApp())).toEqual([['guide_opened', { game: 'skyjo', from: 'game' }]]);
  });
});
