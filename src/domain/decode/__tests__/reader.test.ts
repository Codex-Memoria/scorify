import { describe, expect, it } from '@jest/globals';
import { decoded, readObject } from '@/domain/decode/reader';

describe('decoded', () => {
  it('gives the value read, or the refusal', () => {
    expect(decoded(readObject, { a: 1 })).toEqual({ ok: true, value: { a: 1 } });
    expect(decoded(readObject, [])).toEqual({ ok: false, error: expect.objectContaining({ message: 'not a record' }) });
  });

  it('lets a bug of the reader through, which is no refusal', () => {
    const broken = (): never => {
      throw new TypeError('bug');
    };

    expect(() => decoded(broken, {})).toThrow(TypeError);
  });
});
