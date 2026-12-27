import { describe, expect, it, jest } from '@jest/globals';
import { Linking } from 'react-native';
import { externalLinks } from '@/platform/externalLinks';

describe('external links', () => {
  it('names a link the phone could not open, with its error as the cause', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('no browser'));

    await expect(externalLinks.open('https://example.org')).rejects.toMatchObject({
      message: 'Opening a link failed',
      cause: { message: 'no browser' },
    });
  });
});
