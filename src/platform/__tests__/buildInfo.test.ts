import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Platform } from 'react-native';
import { buildInfo } from '@/platform/buildInfo';

// A build the phone reports nothing about: no version in the config, no update id, no channel.
jest.mock('expo-updates', () => ({ updateId: null, channel: null }));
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
});
