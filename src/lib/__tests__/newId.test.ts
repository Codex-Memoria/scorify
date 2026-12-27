import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { newId } from '@/lib/newId';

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
