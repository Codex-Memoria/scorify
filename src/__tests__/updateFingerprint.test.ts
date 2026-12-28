import { describe, expect, it, jest } from '@jest/globals';

/** What the fingerprint takes of the app at `version`. */
function sourcesAt(version: string): unknown {
  let sources: unknown;
  jest.isolateModules(() => {
    jest.doMock('../../app.json', () => ({ expo: { version } }));
    sources = jest.requireActual<{ extraSources: unknown }>('../../fingerprint.config').extraSources;
  });

  return sources;
}

describe('the fingerprint that says which builds an update reaches', () => {
  it('is the same for a patch, which an update may bring', () => {
    expect(sourcesAt('1.0.1')).toEqual(sourcesAt('1.0.0'));
  });

  it.each(['1.1.0', '2.0.0', '10.0.0'])('changes with a new version, %s', (version) => {
    expect(sourcesAt(version)).not.toEqual(sourcesAt('1.0.0'));
  });
});
