import { describe, expect, it } from '@jest/globals';
import app from '../../app.json';
import fingerprintConfig from '../../fingerprint.config';

describe('the fingerprint that says which builds an update reaches', () => {
  it('changes with the version of the app', () => {
    expect(fingerprintConfig.extraSources).toEqual([expect.objectContaining({ type: 'contents', contents: app.expo.version })]);
  });
});
