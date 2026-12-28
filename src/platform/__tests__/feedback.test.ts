import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Linking } from 'react-native';
import { createFeedbackChannels } from '@/platform/feedback';
import { causeOf } from '@/test/causeOf';

// A phone whose review window the test sets; the URLs it opens are kept.
const mockReview = { available: true, requested: 0 };
jest.mock('expo-store-review', () => ({
  isAvailableAsync: () => Promise.resolve(mockReview.available),
  requestReview: () => {
    mockReview.requested += 1;
    return Promise.resolve();
  },
}));
jest.mock('expo-updates', () => ({ updateId: 'abc', channel: 'production' }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.2.0' } }));

const opened: string[] = [];
let refuseMail = false;
const noActivity = new Error('No activity found');
const logged: unknown[] = [];
const channels = createFeedbackChannels({ record: (_kind: string, error: unknown) => void logged.push(error) });

beforeEach(() => {
  Object.assign(mockReview, { available: true, requested: 0 });
  opened.length = 0;
  logged.length = 0;
  refuseMail = false;
  jest.spyOn(Linking, 'openURL').mockImplementation(async (url: string) => {
    if (refuseMail && url.startsWith('mailto:')) throw noActivity;
    opened.push(url);
  });
});

describe('feedback channels', () => {
  it('opens a mail in the mail app', async () => {
    await expect(channels.openMail('mailto:team@scorify.test')).resolves.toBe('opened');
    expect(opened).toEqual(['mailto:team@scorify.test']);
  });

  it('says when no app on the phone sends mail, and logs why', async () => {
    refuseMail = true;
    await expect(channels.openMail('mailto:team@scorify.test')).resolves.toBe('noMailApp');
    expect(logged).toEqual([expect.any(Error)]);
    expect(logged[0]).toMatchObject({ message: 'Mail app not opened' });
    expect(causeOf(logged[0])).toBe(noActivity);
  });

  it('tells the build, the update and the system', () => {
    // Jest runs as a development build, which the version says.
    expect(channels.buildInfo()).toEqual(['Scorify 1.2.0-dev', 'Update: abc (production)', expect.stringMatching(/^ios /)]);
  });

  it('tells whether the phone can show the review window', async () => {
    mockReview.available = false;

    await expect(channels.canRequestReview()).resolves.toBe(false);
  });

  it('requests the review window', async () => {
    await channels.requestReview();

    expect(mockReview.requested).toBe(1);
  });
});
