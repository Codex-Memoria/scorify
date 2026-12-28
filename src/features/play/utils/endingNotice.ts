import type { EndCheck } from '@/domain/game/endConditions';
import type { NameOf } from '@/domain/game/participants';
import { totalOf, totals } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import { inlineList } from '@/utils/inlineList';

/** What the rules sheet warns of when the rules being set end `game` as soon as they are saved: who is already at the target, or the limit played. */
export function endingNotice(tr: Dict, game: Readonly<Game>, end: EndCheck, name: NameOf): NoticeContent | undefined {
  if (!end.ended) return undefined;
  if (end.reason !== 'target') return { kind: 'warning', title: tr.gameRules.limitReached, message: tr.gameRules.endsOnSave };
  const sums = totals(game);
  const reached = game.participants
    .filter(({ id }) => end.reachedBy.includes(id))
    .map((seat) => tr.common.labelled(name(seat), tr.format.score(totalOf(sums, seat.id))));

  return { kind: 'warning', title: tr.gameRules.targetReached, message: `${inlineList(reached)}. ${tr.gameRules.endsOnSave}` };
}
