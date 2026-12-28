import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useTrumpMark } from '@/features/round-entry/belote/hooks/useTrumpMark';
import { TestProviders } from '@/test/render';

describe('useTrumpMark', () => {
  it('marks a suit with its symbol and a Coinche bid with its letters', async () => {
    const { result } = await renderHook(() => useTrumpMark(), { wrapper: TestProviders });

    expect([result.current('hearts'), result.current('clubs'), result.current('noTrump'), result.current('allTrump')]).toEqual([
      '♥',
      '♣',
      'SA',
      'TA',
    ]);
  });
});
