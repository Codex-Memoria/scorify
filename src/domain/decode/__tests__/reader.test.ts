import { describe, expect, it } from '@jest/globals';
import { decoded } from '@/domain/decode/reader';

describe('decoded', () => {
  it('lets a bug of the reader through, which is no refusal', () => {
    const broken = (): never => {
      throw new TypeError('bug');
    };

    expect(() => decoded(broken, {})).toThrow(TypeError);
  });
});
