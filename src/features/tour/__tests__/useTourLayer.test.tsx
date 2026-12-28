import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { currentStep } from '@/domain/tour/tourState';
import { useTourLayer } from '@/features/tour/hooks/useTourLayer';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const tourShown = () => required(testApp().store.getState().tour, 'the tour');

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useTourLayer', () => {
  it('goes on by one step when « Next » is pressed twice before the next bubble is drawn', async () => {
    testApp().services.tour.start('Quick game');
    const { result } = await renderHook(() => useTourLayer(tourShown(), 'blocked'), { wrapper: TestProviders });
    const { onPress } = result.current.primary;

    await act(async () => {
      onPress();
      onPress();
    });

    expect(currentStep(tourShown())).toBe('fromGame');
  });
});
