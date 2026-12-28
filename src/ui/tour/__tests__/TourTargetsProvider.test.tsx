import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { TourTargetsProvider, useTourTargets } from '@/ui/tour/TourTargetsProvider';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('TourTargetsProvider', () => {
  it('keeps one set of targets for the views below it, whatever they redraw', async () => {
    const { result, rerender } = await renderHook(useTourTargets, { wrapper: TourTargetsProvider });
    const first = result.current;

    await rerender(undefined);

    expect(result.current).toBe(first);
  });

  it('gives each provider its own set of targets', async () => {
    const { result: one } = await renderHook(useTourTargets, { wrapper: TourTargetsProvider });
    const { result: other } = await renderHook(useTourTargets, { wrapper: TourTargetsProvider });

    expect(one.current).not.toBe(other.current);
  });

  it('refuses to be read from a view with no provider above it', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(renderHook(useTourTargets)).rejects.toThrow('useTourTargets needs a TourTargetsProvider above it');
  });
});
