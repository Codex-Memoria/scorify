import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useDialogQueue } from '@/ui/feedback/DialogProvider';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useDialogQueue', () => {
  it('refuses to run without a DialogProvider above it, and says which', async () => {
    // React logs the error it rethrows.
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(renderHook(() => useDialogQueue())).rejects.toThrow('useDialogQueue needs a DialogProvider above it');
  });
});
