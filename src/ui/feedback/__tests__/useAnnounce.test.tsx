import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo, Platform } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { heardAnnouncements } from '@/test/a11y';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

// What VoiceOver would say: the test runs as iOS.
let said: readonly string[] = [];

beforeEach(() => {
  said = heardAnnouncements();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useAnnounce', () => {
  it('says each new message, not the one shown first nor a repeat', async () => {
    const { rerender } = await renderHook(({ message }: { message: string }) => useAnnounce(message), {
      initialProps: { message: '3 cœurs manquent' },
    });

    await rerender({ message: '1 cœur manque' });
    await rerender({ message: '1 cœur manque' });
    await rerender({ message: 'Tous les cœurs sont comptés' });

    expect(said).toEqual(['1 cœur manque', 'Tous les cœurs sont comptés']);
  });

  it('says text that appears as soon as it is shown', async () => {
    await renderHook(() => useAnnounce('Ana prend la tête', { when: 'shown' }));

    expect(said).toEqual(['Ana prend la tête']);
  });

  it('cuts in by default, and waits for what VoiceOver is saying when asked to queue', async () => {
    const cutting = await renderHook(({ message }: { message: string }) => useAnnounce(message), { initialProps: { message: 'Reste 101' } });
    const queued = await renderHook(({ message }: { message: string }) => useAnnounce(message, { queue: true }), {
      initialProps: { message: 'Reste 101' },
    });

    await cutting.rerender({ message: '1 cœur manque' });
    await queued.rerender({ message: 'Reste 41 : valide la volée' });

    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('1 cœur manque');
    expect(AccessibilityInfo.announceForAccessibilityWithOptions).toHaveBeenCalledWith('Reste 41 : valide la volée', { queue: true });
    expect(said).toEqual(['1 cœur manque', 'Reste 41 : valide la volée']);
  });

  it('leaves Android to the live region, unless the message is in none', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const { rerender } = await renderHook(({ message }: { message: string }) => useAnnounce(message), { initialProps: { message: 'Reste 101' } });
    await rerender({ message: 'Reste 41' });
    const everywhere = await renderHook(({ message }: { message: string }) => useAnnounce(message, { where: 'everywhere' }), {
      initialProps: { message: 'Reste 101' },
    });

    await everywhere.rerender({ message: '1re fléchette : Triple 20' });

    expect(said).toEqual(['1re fléchette : Triple 20']);
  });
});
