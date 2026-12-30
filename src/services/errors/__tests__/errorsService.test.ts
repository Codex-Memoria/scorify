import { describe, expect, it } from '@jest/globals';
import { createErrorsService } from '@/services/errors/createErrorsService';
import { createMemoryErrorLog } from '@/test/fakes';

describe('errors service', () => {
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
