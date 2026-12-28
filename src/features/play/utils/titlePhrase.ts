import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import type { Dict } from '@/i18n';

/** The names a title's sentence quotes: the seat that earned it and, for a title won over one, its rival. */
export interface TitleNames {
  readonly seatName: string;
  readonly rival?: string;
  /** Whether the seat is a team, whose chosen name takes no verb. */
  readonly team: boolean;
}

/** The sentence that tells why a person earned a title (naming its rival if won over one); a team gets its name alone. */
export function titlePhrase(tr: Dict, title: EarnedTitle, { seatName, rival, team }: Readonly<TitleNames>): string {
  if (team) return seatName;
  // The sentences differ in arity: only the one of a title won over a rival reads the third argument.
  return tr.titles.texts[title.id](seatName, title.value ?? 0, rival ?? '');
}
