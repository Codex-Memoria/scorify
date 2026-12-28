import { describe, expect, it } from '@jest/globals';
import { feedbackMailUrl } from '@/domain/feedback/feedbackMail';

const build = ['Scorify 1.2.0', 'Update: abc (production)', 'android 34'];
const mail = { subject: 'Scorify : un bug', intro: 'Bonjour,', theme: 'pixel', locale: 'fr' } as const;

describe('feedbackMailUrl', () => {
  it('addresses a bug report to the team, with what helps reproduce it under the intro', () => {
    const url = feedbackMailUrl('team@scorify.test', { ...mail, kind: 'bug' }, build);

    expect(url).toMatch(/^mailto:team@scorify\.test\?subject=Scorify%20%3A%20un%20bug&body=/);
    expect(decodeURIComponent(url.split('&body=')[1] ?? '')).toBe(
      'Bonjour,\n\n\n---\nScorify 1.2.0\nUpdate: abc (production)\nandroid 34\nTheme: pixel\nLanguage: fr'
    );
  });

  it('adds to a report on a game what helps reproduce it, and which game', () => {
    const url = feedbackMailUrl('team@scorify.test', { ...mail, kind: 'game', game: 'cascadia' }, build);

    expect(decodeURIComponent(url.split('&body=')[1] ?? '')).toBe(
      'Bonjour,\n\n\n---\nScorify 1.2.0\nUpdate: abc (production)\nandroid 34\nTheme: pixel\nLanguage: fr\nGame: cascadia'
    );
  });

  it('leaves an idea to the user, with room to write under the intro', () => {
    const url = feedbackMailUrl('team@scorify.test', { ...mail, kind: 'idea' }, build);

    expect(decodeURIComponent(url.split('&body=')[1] ?? '')).toBe('Bonjour,\n\n');
  });
});
