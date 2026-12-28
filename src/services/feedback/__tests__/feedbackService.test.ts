import { describe, expect, it } from '@jest/globals';
import { createTestApp } from '@/test/testApp';

const idea = { kind: 'idea', subject: 'Idée', intro: 'Bonjour', theme: 'classic', locale: 'fr' } as const;

describe('feedback service', () => {
  it('opens no mail while there is no support address', async () => {
    const app = createTestApp();

    expect(await app.services.feedback.send(idea)).toBe('noAddress');
    expect([app.services.feedback.supportEmail(), app.feedback.mails]).toEqual([null, []]);
  });

  it('mails the team at its address, and a bug report with the build it happened on', async () => {
    const app = createTestApp();
    app.feedbackSetup.supportEmail = 'team@scorify.test';

    expect(await app.services.feedback.send(idea)).toBe('opened');
    await app.services.feedback.send({ ...idea, kind: 'bug', subject: 'Bug' });

    expect(app.services.feedback.supportEmail()).toBe('team@scorify.test');
    expect(app.feedback.mails).toEqual([
      'mailto:team@scorify.test?subject=Idée&body=Bonjour\n\n',
      'mailto:team@scorify.test?subject=Bug&body=Bonjour\n\n\n---\nScorify 1.0.0\nandroid 34\nTheme: classic\nLanguage: fr',
    ]);
  });

  it('says when no mail app took the message', async () => {
    const app = createTestApp();
    app.feedbackSetup.supportEmail = 'team@scorify.test';
    app.feedback.openMail = async () => 'noMailApp';

    expect(await app.services.feedback.send(idea)).toBe('noMailApp');
  });
});
