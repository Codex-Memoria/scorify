import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useServices } from '@/hooks/useServices';
import { useIsReady } from '@/store/selectors';

describe('services provider', () => {
  it('says what is missing when a view reads the services without it', async () => {
    await expect(renderHook(() => useServices())).rejects.toThrow('useServices needs a ServicesProvider above it');
  });

  it('says what is missing when a view reads the store without it', async () => {
    await expect(renderHook(() => useIsReady())).rejects.toThrow('useAppState needs a StoreProvider above it');
  });
});
