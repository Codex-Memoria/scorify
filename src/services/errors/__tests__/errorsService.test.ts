import { describe, expect, it } from '@jest/globals';
import { createErrorsService } from '@/services/errors/createErrorsService';
import { createMemoryErrorLog } from '@/test/fakes';

describe('errors service', () => {
  it('logs recovered failures and crashes apart, under the screen open at the time', () => {
    const errorLog = createMemoryErrorLog();
    const errors = createErrorsService({ errorLog });
    const failure = new Error('disk full');
    const crash = new Error('undefined is not a function');

    errors.setScreen('/game/[id]');
    errors.record(failure);
    errors.recordCrash(crash);

    expect(errorLog.entries).toEqual([
      { kind: 'error', error: failure, screen: '/game/[id]' },
      { kind: 'render', error: crash, screen: '/game/[id]' },
    ]);
  });

  it('counts, clears and shares the log', async () => {
    const errorLog = createMemoryErrorLog();
    const errors = createErrorsService({ errorLog });
    errors.record(new Error('disk full'));
    expect(errors.count()).toBe(1);

    await errors.share('Partager le journal');
    errors.clear();

    expect(errorLog.shared).toEqual(['Partager le journal']);
    expect(errors.count()).toBe(0);
  });

  it('tells its listeners the count changed, once the caller is done, until they stop listening', async () => {
    const errorLog = createMemoryErrorLog();
    const errors = createErrorsService({ errorLog });
    const heard: number[] = [];
    const stop = errors.onCountChanged(() => heard.push(errors.count()));

    errorLog.record('console', new Error('uncaught'));
    expect(heard).toEqual([]);
    await Promise.resolve();
    errors.clear();
    await Promise.resolve();
    expect(heard).toEqual([1, 0]);

    stop();
    errors.record(new Error('disk full'));
    await Promise.resolve();
    expect(heard).toEqual([1, 0]);
  });
});
