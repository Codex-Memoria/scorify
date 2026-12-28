/** What a message to the team is about: `game` is a catalogue game to correct, `missingGame` one to add. */
export type FeedbackKind = 'idea' | 'bug' | 'game' | 'missingGame';

/** Whether a message goes with the build and the look of the app, which help reproduce what it reports. */
export const carriesBuild = (kind: FeedbackKind): boolean => kind === 'bug' || kind === 'game';

/** A message to the team, written in the user's language. */
export interface FeedbackMail {
  readonly kind: FeedbackKind;
  readonly subject: string;
  /** The opening the user writes after; a report on a bug or a game adds the diagnostics below it. */
  readonly intro: string;
  readonly theme: string;
  readonly locale: string;
  /** The catalogue id of the game a message is about. */
  readonly game?: string;
}

/**
 * The mailto: URL of `mail` to `address`. A report on a bug or a game carries below its intro, after a rule,
 * what helps reproduce it: the `build` lines, the theme and language, then the game it is about.
 */
export function feedbackMailUrl(address: string, mail: Readonly<FeedbackMail>, build: readonly string[]): string {
  const game = mail.game === undefined ? [] : [`Game: ${mail.game}`];
  const diagnostics = [...build, `Theme: ${mail.theme}`, `Language: ${mail.locale}`, ...game].join('\n');
  const body = carriesBuild(mail.kind) ? `${mail.intro}\n\n\n---\n${diagnostics}` : `${mail.intro}\n\n`;
  return `mailto:${address}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(body)}`;
}
