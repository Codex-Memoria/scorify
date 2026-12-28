import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useServices } from '@/hooks/useServices';
import { useIsReady } from '@/store/selectors';
import { TestProviders } from '@/test/render';
import { resetApp } from '@/test/testApp';

describe('services provider', () => {
  it('gives the views the services and the store of the app it wraps', async () => {
    const app = resetApp();

    const { result } = await renderHook(() => ({ services: useServices(), ready: useIsReady() }), { wrapper: TestProviders });

    expect(result.current.services).toBe(app.services);
    expect(result.current.ready).toBe(true);
  });

  it('says what is missing when a view reads the services without it', async () => {
    await expect(renderHook(() => useServices())).rejects.toThrow('useServices needs a ServicesProvider above it');
  });

  it('says what is missing when a view reads the store without it', async () => {
    await expect(renderHook(() => useIsReady())).rejects.toThrow('useAppState needs a StoreProvider above it');
  });
});
