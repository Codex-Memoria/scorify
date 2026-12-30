import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useTourTargets } from '@/ui/tour/TourTargetsProvider';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('TourTargetsProvider', () => {
  it('refuses to be read from a view with no provider above it', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(renderHook(useTourTargets)).rejects.toThrow('useTourTargets needs a TourTargetsProvider above it');
  });
});
