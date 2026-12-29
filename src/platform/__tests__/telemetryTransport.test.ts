import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createTelemetryTransport } from '@/platform/telemetryTransport';

const URL = 'https://telemetry.test/errors';
const answering = (status: number) => jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status }));

const transport = createTelemetryTransport({ version: '1.2.0' });

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('the telemetry transport', () => {
  it('posts the body as Scorify, naming its version and sending no cookie', async () => {
    const fetched = answering(204);

    await transport.post(URL, '{"a":1}');

    expect(fetched).toHaveBeenCalledWith(
      URL,
      expect.objectContaining({
        method: 'POST',
        body: '{"a":1}',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', 'X-Telemetry-Client': 'scorify', 'User-Agent': 'Scorify/1.2.0' },
      })
    );
  });

  it.each([
    [200, 'taken'],
    [204, 'taken'],
    [400, 'notTaken'],
    [413, 'notTaken'],
    [429, 'notTaken'],
    [503, 'notTaken'],
  ])('reads a %i as %s', async (status, delivery) => {
    answering(status);

    expect(await transport.post(URL, '{}')).toBe(delivery);
  });

  it('takes a phone without network for a body not taken', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));

    expect(await transport.post(URL, '{}')).toBe('notTaken');
  });

  it('gives up on a server that does not answer within five seconds', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        })
    );

    const delivery = transport.post(URL, '{}');
    await jest.advanceTimersByTimeAsync(5000);

    expect(await delivery).toBe('notTaken');
  });
});
