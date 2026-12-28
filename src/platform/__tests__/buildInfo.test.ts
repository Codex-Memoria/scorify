import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Platform } from 'react-native';
import { buildInfo, installedBuild } from '@/platform/buildInfo';

// A build the phone reports nothing about: no version in the config, no update id, no channel.
const mockUpdates: { updateId: string | null; channel: string | null; isEmbeddedLaunch: boolean } = {
  updateId: null,
  channel: null,
  isEmbeddedLaunch: false,
};
// Read at each call: the mock is made before the values above are.
jest.mock('expo-updates', () => ({
  __esModule: true,
  get updateId() {
    return mockUpdates.updateId;
  },
  get channel() {
    return mockUpdates.channel;
  },
  get isEmbeddedLaunch() {
    return mockUpdates.isEmbeddedLaunch;
  },
}));
jest.mock('expo-constants', () => ({ expoConfig: null }));

afterEach(() => {
  jest.restoreAllMocks();
});

describe('build info', () => {
  it('names the maker and model of the phone when the system gives them', () => {
    const constants: typeof Platform.constants & { Manufacturer: string; Model: string } = {
      ...Platform.constants,
      Manufacturer: 'Google',
      Model: 'Pixel 8',
    };
    jest.spyOn(Platform, 'constants', 'get').mockReturnValue(constants);

    expect(buildInfo()).toContain('Device: Google Pixel 8');
  });

  it('says an embedded build with no channel and no known version', () => {
    // Jest runs as a development build, which the version says.
    expect(buildInfo()).toEqual(['Scorify ?-dev', 'Update: embedded (no channel)', expect.stringMatching(/^ios /)]);
  });

  it.each([
    ['the code the build came with, though it has an update id', true, 'embedded'],
    ['the update downloaded since', false, 'abc'],
  ])('names %s', (_what, isEmbeddedLaunch, update) => {
    Object.assign(mockUpdates, { updateId: 'abc', isEmbeddedLaunch });

    expect(installedBuild().update).toBe(update);
  });
});
