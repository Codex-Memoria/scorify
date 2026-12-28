import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useAppFonts } from '@/hooks/useAppFonts';
import { TestProviders } from '@/test/render';
import type { TestApp } from '@/test/testApp';
import { resetApp } from '@/test/testApp';

// What the font loader answers: loaded or not, and why it failed.
const mockFonts: { loaded: boolean; error: Error | null } = { loaded: false, error: null };
jest.mock('expo-font', () => ({ useFonts: () => [mockFonts.loaded, mockFonts.error] }));

let app: TestApp;

beforeEach(() => {
  app = resetApp();
  mockFonts.loaded = false;
  mockFonts.error = null;
});

describe('useAppFonts', () => {
  it('waits for the fonts while they load', async () => {
    const { result } = await renderHook(() => useAppFonts(), { wrapper: TestProviders });

    expect(result.current).toBe(false);
  });

  it('opens the app once the fonts are loaded', async () => {
    mockFonts.loaded = true;

    const { result } = await renderHook(() => useAppFonts(), { wrapper: TestProviders });

    expect(result.current).toBe(true);
    expect(app.errorLog.entries).toEqual([]);
  });

  it('lets the app open on the system faces when the fonts fail, logging why', async () => {
    mockFonts.error = new Error('font file missing');

    const { result } = await renderHook(() => useAppFonts(), { wrapper: TestProviders });

    expect(result.current).toBe(true);
    expect(app.errorLog.entries.map((e) => e.error)).toEqual([
      expect.objectContaining({ message: 'Fonts not loaded', cause: expect.objectContaining({ message: 'font file missing' }) }),
    ]);
  });
});
