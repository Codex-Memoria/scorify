import { getCatalogGame } from '@/catalog/entries';
import { guideText } from '@/catalog/guides';
import type { FeedbackKind } from '@/domain/feedback/feedbackMail';
import type { Dict } from '@/i18n';
import type { Locale } from '@/lib/format';

/** What the message page was opened for. */
export interface MessageRequest {
  readonly kind: FeedbackKind;
  /** The catalogue id of the game it is about. */
  readonly game: string | undefined;
  readonly title: string;
  /** The subject of the same message, sent by mail. */
  readonly subject: string;
}

/** The kinds a route can name; one about a game needs the game too. */
const isPlainKind = (kind: string | undefined): kind is Exclude<FeedbackKind, 'game'> => kind === 'bug' || kind === 'idea' || kind === 'missingGame';

/** The message a route asks for by its `kind` and its `game`; an idea when it names none the app knows. */
export function messageRequestOf(
  { kind, game }: { readonly kind: string | undefined; readonly game: string | undefined },
  { tr, locale }: { readonly tr: Dict; readonly locale: Locale }
): MessageRequest {
  const entry = kind === 'game' ? getCatalogGame(game) : undefined;
  if (entry) {
    const { name } = guideText(entry, locale);

    return { kind: 'game', game: entry.id, title: name, subject: tr.guide.feedbackSubject(name) };
  }
  const plain = isPlainKind(kind) ? kind : 'idea';
  const { ideaSubject, bugSubject } = tr.feedback;
  const subjects = { idea: ideaSubject, bug: bugSubject, missingGame: tr.message.missingGameSubject };

  return { kind: plain, game: undefined, title: tr.message.titles[plain], subject: subjects[plain] };
}
