import { describe, expect, it } from '@jest/globals';
import { argbOf } from '@/test/argbOf';

describe('argbOf', () => {
  it('gives a colour as an opaque ARGB number, however it is written', () => {
    expect(argbOf('#102030')).toBe(argbOf('rgb(16, 32, 48)'));
    expect(argbOf('#102030')).not.toBe(argbOf('#102031'));
  });

  it('refuses a colour React Native does not read, naming it', () => {
    expect(() => argbOf('not a colour')).toThrow('React Native reads no colour in "not a colour"');
  });
});
