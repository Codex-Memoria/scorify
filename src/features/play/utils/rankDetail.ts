import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import type { RankingEntry } from '@/domain/game/scoring';
import type { Dict } from '@/i18n';
import type { TitleNames } from '@/features/play/utils/titlePhrase';
import { titlePhrase } from '@/features/play/utils/titlePhrase';

/** What a seat's title says about it: « Victoire tranquille », its rarity « Commun », and the sentence that tells why, or a team's name alone. */
export interface EarnedDetail {
  readonly title: string;
  readonly rarity: string;
  readonly phrase: string;
}

/** A line of the ranking as a screen reader names it, and what its detail sheet tells. */
export interface RankDetail {
  readonly label: string;
  /** « 2e. Score 140 »: the place and the total, named. */
  readonly summary: string;
  readonly earned: EarnedDetail | undefined;
}

/** U+00A0, spelled by its code so the invisible character is named where it is used. */
const NO_BREAK_SPACE = String.fromCharCode(0xa0);

/** « a · b » with a no-break space before the dot, so a line that breaks ends on the dot and never starts with it. */
export const dotted = (a: string, b: string): string => `${a}${NO_BREAK_SPACE}· ${b}`;

/**
 * What a seat's line of the ranking says. On screen it shows no « invité »
 * and no rarity, the avatar and the title's colour say them; its accessible name and its detail sheet
 * write them out.
 */
export function rankDetail(tr: Dict, row: RankingEntry, title: EarnedTitle | undefined, names: Readonly<TitleNames>): RankDetail {
  const place = tr.format.ordinal(row.rank);
  const total = tr.format.score(row.total);
  const guest = row.participant.guestName === undefined ? [] : [tr.common.guest];
  const titled = title ? [`${tr.titles.names[title.id]}, ${tr.titles.rarity[title.rarity]}`] : [];
  return {
    label: [tr.common.rankLabel(place, names.seatName), ...guest, total, ...titled].join(', '),
    summary: tr.end.detail.placeScore(row.rank, total),
    earned: title && {
      title: tr.titles.names[title.id],
      rarity: tr.titles.rarity[title.rarity],
      phrase: titlePhrase(tr, title, names),
    },
  };
}
