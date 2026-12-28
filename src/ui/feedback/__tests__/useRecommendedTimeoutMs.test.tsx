import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';
import { renderHook, waitFor } from '@testing-library/react-native';
import { useRecommendedTimeoutMs } from '@/ui/feedback/useRecommendedTimeoutMs';

afterEach(() => {
  // Drops a once-implementation a test leaves unused, back to the setup's pass-through (src/test/setup.ts).
  jest
    .mocked(AccessibilityInfo.getRecommendedTimeoutMillis)
    .mockReset()
    .mockImplementation((timeoutMs) => Promise.resolve(timeoutMs));
});

describe('useRecommendedTimeoutMs', () => {
  it('stretches the timeout to what the phone asks for', async () => {
    jest.mocked(AccessibilityInfo.getRecommendedTimeoutMillis).mockResolvedValueOnce(20000);

    const { result } = await renderHook(() => useRecommendedTimeoutMs(5000));

    await waitFor(() => expect(result.current).toBe(20000));
  });
});
