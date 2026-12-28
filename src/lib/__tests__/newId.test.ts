import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { newId, withoutRecordIds } from '@/lib/newId';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('newId', () => {
  it('joins the creation time and eight random characters, both in base 36', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    jest.spyOn(Math, 'random').mockReturnValue(0.123456789);

    expect(newId()).toBe('loyw3v28-4fzzzxjy');
  });

  it('gives another id to a second call at the same time', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    const random = jest.spyOn(Math, 'random');
    random.mockReturnValueOnce(0.25).mockReturnValueOnce(0.75);

    expect(newId()).not.toBe(newId());
  });
});

describe('withoutRecordIds', () => {
  it('replaces every id newId gives, and nothing else of an error', () => {
    const text = `Game ${newId()} not deleted\nCaused by: Error: seat ${newId()}, round 12 at index.android.bundle:1:4948253`;

    expect(withoutRecordIds(text)).toBe('Game <id> not deleted\nCaused by: Error: seat <id>, round 12 at index.android.bundle:1:4948253');
  });

  it('replaces an id whose random part came out short', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    expect(withoutRecordIds(newId())).toBe('<id>');
  });
});
