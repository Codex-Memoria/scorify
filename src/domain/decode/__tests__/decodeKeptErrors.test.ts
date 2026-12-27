import { describe, expect, it } from '@jest/globals';
import { decodeKeptErrors } from '@/domain/decode/decodeKeptErrors';

describe('decodeKeptErrors', () => {
  it('reads back the reports as they were written', () => {
    expect(decodeKeptErrors('["{\\"message\\":\\"boom\\"}"]')).toEqual({ ok: true, value: ['{"message":"boom"}'] });
  });

  it.each([
    ['something else than a list', '{}', 'not a list'],
    ['a report that is not text', '["{}", 3]', '[1]: not text'],
  ])('refuses %s with the reason', (_case, raw, reason) => {
    expect(decodeKeptErrors(raw)).toEqual({ ok: false, error: expect.objectContaining({ message: expect.stringContaining(reason) }) });
  });
});
