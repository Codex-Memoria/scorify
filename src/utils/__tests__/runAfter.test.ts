import { describe, expect, it } from '@jest/globals';
import { runAfter } from '@/utils/runAfter';

describe('runAfter', () => {
  it('runs the first action before the other', () => {
    const calls: string[] = [];
    const wrapped = runAfter(
      () => calls.push('first'),
      () => calls.push('run')
    );

    wrapped();

    expect(calls).toEqual(['first', 'run']);
  });

  it('passes its arguments to the action it wraps, none to the first', () => {
    const received: unknown[][] = [];
    const firstArgs: unknown[][] = [];
    const wrapped = runAfter(
      (...args: unknown[]) => firstArgs.push(args),
      (index: number, name: string) => received.push([index, name])
    );

    wrapped(2, 'Ana');

    expect(received).toEqual([[2, 'Ana']]);
    expect(firstArgs).toEqual([[]]);
  });

  it('runs nothing until the wrapped action is called', () => {
    const calls: string[] = [];

    runAfter(
      () => calls.push('first'),
      () => calls.push('run')
    );

    expect(calls).toEqual([]);
  });
});
