import type { GameId } from '@/domain/game/ids';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useT } from '@/i18n';
import { useLiveGame } from '@/store/selectors';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';

/** The words for the rounds of game `id`, the plain ones when it is gone. */
export function useRoundWordingFor(id: GameId): RoundWording {
  const tr = useT();
  const game = useLiveGame(id);
  return roundWordingOf(tr, game?.rulesSnapshot ?? {});
}

/** The words for the rounds of the route's game. */
export function useRoundWording(): RoundWording {
  return useRoundWordingFor(useRouteGame().id);
}
