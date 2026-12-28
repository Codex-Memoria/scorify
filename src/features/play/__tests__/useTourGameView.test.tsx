import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { tourStepsFor, viewOf } from '@/domain/tour/tourSteps';
import { useTourGameView } from '@/features/play/hooks/useTourGameView';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

describe('useTourGameView', () => {
  it('has no view while no tour is under way', async () => {
    const { result } = await renderHook(() => useTourGameView(), { wrapper: TestProviders });

    expect(result.current).toBeUndefined();
  });

  it('gives the view of the step the tour is on, and none for a step that needs none', async () => {
    const steps = tourStepsFor({ hasRunningGame: false });
    const viewed = steps.findIndex((step) => viewOf(step) !== undefined);
    const { result } = await renderHook(() => useTourGameView(), { wrapper: TestProviders });

    await act(async () => testApp().services.tour.start('Uno'));
    expect(result.current).toBeUndefined();
    for (const step of steps.slice(0, viewed)) await act(async () => testApp().services.tour.next(step));

    expect(viewed).toBeGreaterThan(0);
    expect(result.current).toBe(viewOf(required(steps[viewed], 'a step with a view')));
  });
});
