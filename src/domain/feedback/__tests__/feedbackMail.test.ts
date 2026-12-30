import { describe, expect, it } from '@jest/globals';
import { feedbackMailUrl } from '@/domain/feedback/feedbackMail';

const build = ['Scorify 1.2.0', 'Update: abc (production)', 'android 34'];
const mail = { subject: 'Scorify : un bug', intro: 'Bonjour,', theme: 'pixel', locale: 'fr' } as const;

describe('feedbackMailUrl', () => {
  it('adds to a report on a game what helps reproduce it, and which game', () => {
    const url = feedbackMailUrl('team@scorify.test', { ...mail, kind: 'game', game: 'cascadia' }, build);

    expect(decodeURIComponent(url.split('&body=')[1] ?? '')).toBe(
      'Bonjour,\n\n\n---\nScorify 1.2.0\nUpdate: abc (production)\nandroid 34\nTheme: pixel\nLanguage: fr\nGame: cascadia'
    );
  });
});
