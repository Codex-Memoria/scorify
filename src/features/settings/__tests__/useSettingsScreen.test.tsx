import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useSettingsScreen } from '@/features/settings/hooks/useSettingsScreen';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useSettingsScreen', () => {
  it('lists the phone language first, then each language by its own name', async () => {
    const { result } = await renderHook(() => useSettingsScreen(), { wrapper: TestProviders });

    expect(result.current.languages[0]).toEqual({ value: 'system', label: 'Langue du téléphone' });
    expect(result.current.languages).toContainEqual({ value: 'de', label: 'Deutsch' });
  });

  it.each([
    ['round highlights', 'highlightsOn', 'setHighlightsOn', 'roundHighlights'],
    ['keep screen on', 'keepScreenOn', 'setKeepScreenOn', 'keepScreenOn'],
    ['vibration', 'hapticsOn', 'setHapticsOn', 'haptics'],
  ] as const)('the %s setting is on by default, turns off, then on again', async (_name, isOn, setOn, storedKey) => {
    const { result } = await renderHook(() => useSettingsScreen(), { wrapper: TestProviders });
    expect(result.current[isOn]).toBe(true);

    await act(async () => result.current[setOn](false));

    expect(result.current[isOn]).toBe(false);
    expect(testApp().storage.values.get(storedKey)).toBe('off');

    await act(async () => result.current[setOn](true));

    expect(result.current[isOn]).toBe(true);
    expect(testApp().storage.values.get(storedKey)).toBe('on');
  });

  it('shows the version of the installed build', async () => {
    const { result } = await renderHook(() => useSettingsScreen(), { wrapper: TestProviders });

    expect(result.current.version).toBe('1.0.0-test');
  });

  it('opens the page on how the app works from the about section', async () => {
    const { result } = await renderHook(() => useSettingsScreen(), { wrapper: TestProviders });

    required(result.current.aboutActions[0], 'a how it works action').onPress();

    expect(router.push).toHaveBeenCalledWith('/how-it-works');
  });

  it('opens the licences from the about section', async () => {
    const { result } = await renderHook(() => useSettingsScreen(), { wrapper: TestProviders });

    required(result.current.aboutActions[2], 'a licences action').onPress();

    expect(router.push).toHaveBeenCalledWith('/licences');
  });

  it('opens the privacy policy from the about section', async () => {
    const { result } = await renderHook(() => useSettingsScreen(), { wrapper: TestProviders });

    required(result.current.aboutActions[1], 'a privacy policy action').onPress();

    expect(router.push).toHaveBeenCalledWith('/privacy');
  });
});
