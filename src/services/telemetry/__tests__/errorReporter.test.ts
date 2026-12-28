import { beforeEach, describe, expect, it } from '@jest/globals';
import { settle } from '@/test/settle';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

const SERVER = 'https://telemetry.test';

let app: TestApp;

/** An app with a server to send to, whose user answered yes or no. */
function appOf(isAccepted: boolean): TestApp {
  const answered = createTestApp();
  answered.telemetrySetup.url = SERVER;
  answered.services.telemetry.answer(isAccepted);
  return answered;
}

/** The same phone at the next launch: a new app over what the storage of `before` holds. */
async function relaunched(before: TestApp): Promise<TestApp> {
  const next = createTestApp();
  for (const [key, value] of before.storage.values) next.storage.values.set(key, value);
  next.telemetrySetup.url = SERVER;
  await next.services.app.start();
  return next;
}

const record = (message: string): void => app.errorLog.record('error', new Error(message));
/** What the errors an app sent say. */
const reportsOf = ({ transport }: TestApp) =>
  transport.posts
    .filter(({ url }) => url === `${SERVER}/errors`)
    .map(({ body }) => JSON.parse(String(body.properties)) as Readonly<Record<string, unknown>>);
const errorsSentBy = (sender: TestApp) => reportsOf(sender).map((report) => String(report.message).replace('Error: ', ''));

beforeEach(() => {
  app = appOf(true);
});

describe('the error reporter', () => {
  it('sends an error with the build it happened on, and keeps nothing once it is taken', async () => {
    app.errorLog.setScreen('/history');

    record('boom');
    await settle();

    expect(reportsOf(app)).toEqual([
      expect.objectContaining({ kind: 'error', message: 'Error: boom', screen: '/history', version: '1.0.0-test', system: 'android 36' }),
    ]);
    expect(app.storage.get('keptErrors')).toBeNull();
  });

  it('sends each error under an id of its own, which links it to no other nor to the usage', async () => {
    app.services.telemetry.reportOpening();
    record('boom');
    record('bang');
    await settle();

    const senders = app.transport.posts.map(({ body }) => body.anonymous_id);

    // The yes and the opening share the id of the launch.
    expect(senders).toHaveLength(4);
    expect(new Set(senders).size).toBe(3);
  });

  it('sends nothing without a yes', () => {
    app = appOf(false);

    record('boom');

    expect(app.transport.posts).toEqual([]);
    expect(app.storage.get('keptErrors')).toBeNull();
  });

  it('sends nothing while there is no server', () => {
    app.telemetrySetup.url = null;

    record('boom');

    expect(errorsSentBy(app)).toEqual([]);
  });

  it('keeps an error before the server answers, as a fatal one stops the app', () => {
    record('boom');

    expect(app.storage.get('keptErrors')).toContain('boom');
  });

  it('sends an error the server did not take once more, at the next launch, then drops it', async () => {
    app.transport.state.takes = false;
    record('boom');
    await settle();

    const second = await relaunched(app);
    second.transport.state.takes = false;
    await settle();
    const third = await relaunched(second);

    expect([errorsSentBy(app), errorsSentBy(second), errorsSentBy(third)]).toEqual([['boom'], ['boom'], []]);
  });

  it('keeps the five newest errors the server did not take', async () => {
    app.transport.state.takes = false;
    for (let n = 1; n <= 7; n += 1) record(`boom ${n}`);
    await settle();

    expect(errorsSentBy(await relaunched(app))).toEqual(['boom 3', 'boom 4', 'boom 5', 'boom 6', 'boom 7']);
  });

  it('sends the same error once per launch', () => {
    const error = new Error('boom');

    app.errorLog.record('error', error);
    app.errorLog.record('error', error);

    expect(errorsSentBy(app)).toEqual(['boom']);
  });

  it('stops at ten errors per launch', () => {
    for (let n = 1; n <= 12; n += 1) record(`boom ${n}`);

    expect(errorsSentBy(app)).toHaveLength(10);
  });

  it('forgets the errors kept when the user takes the yes back', () => {
    app.transport.state.takes = false;
    record('boom');

    app.services.telemetry.allow('errors', false);

    expect(app.storage.get('keptErrors')).toBeNull();
  });

  it('does not report that it could not keep an error, which would fail again', () => {
    app.storage.set = (key) => app.errorLog.record('error', new Error(`Setting ${key} not saved`));

    record('boom');

    expect(errorsSentBy(app)).toEqual(['boom']);
  });

  it('drops kept errors it cannot read', async () => {
    app.storage.set('keptErrors', '{');

    const next = await relaunched(app);

    expect(errorsSentBy(next)).toEqual([]);
    expect(next.storage.get('keptErrors')).toBeNull();
  });
});
