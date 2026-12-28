import type { NameOf } from '@/domain/game/participants';
import { seatOf } from '@/domain/game/seats';
import { isTeam } from '@/domain/game/teams';
import type { FinalRound } from '@/domain/game/targetEnd';
import type { Game, Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { formatList } from '@/lib/format';
import { roundWordingOf } from '@/utils/roundWording';

/** What a sheet and the game screen say once a total reaches a target that gives a last turn: who reached it, and who plays. */
export interface FinalRoundNotice extends Readonly<Pick<Rules, 'calculator'>> {
  // `calculator` is the game's, so the sentence names the turn as the game names its rounds.
  readonly by: string;
  readonly target: number;
  /** The seats that still play, in playing order. */
  readonly players: readonly string[];
  /** A team is among them: the sentence names it with no verb. */
  readonly team?: true;
}

/** `finalRound` of `game` in names; only a game with a target has one, so another is a bug and throws. */
export function finalRoundNotice(game: Readonly<Game>, finalRound: Readonly<FinalRound>, name: NameOf): FinalRoundNotice {
  const { calculator, targetScore: target } = game.rulesSnapshot;
  if (target === undefined) throw new Error(`Game ${game.id} has a last turn but no target`);
  const seats = [finalRound.by, ...finalRound.players].map((id) => seatOf(game, id));
  return {
    ...(calculator ? { calculator } : {}),
    by: name(seatOf(game, finalRound.by)),
    target,
    players: finalRound.players.map((id) => name(seatOf(game, id))),
    ...(seats.some(isTeam) ? { team: true } : {}),
  };
}

/** The notice as a sentence, « Camille franchit 6 000 : Ana et Ben jouent un dernier tour. », `score` standing for the target. */
export function finalRoundSentence(tr: Dict, notice: Readonly<FinalRoundNotice>, score: string): string {
  const { by, players, team } = notice;
  const words = roundWordingOf(tr, notice);
  const playerNames = formatList([...players], tr.round.and);
  return team ? words.finalRoundTeam(by, score, playerNames) : words.finalRound(by, score, playerNames, players.length > 1);
}
