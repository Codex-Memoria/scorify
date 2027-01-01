import type { Dispatch, SetStateAction } from 'react';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { isFinishOrder } from '@/domain/game/counting';
import type { NameOf } from '@/domain/game/participants';
import type { RoundDraft, RoundSetup } from '@/domain/game/roundDraft';
import { roundDraft, roundSetup } from '@/domain/game/roundDraft';
import { seatOf } from '@/domain/game/seats';
import type { Game } from '@/domain/game/types';
import { addToTotal, clampScore, totalOf } from '@/domain/game/scoring';
import { SCORING_HELP } from '@/domain/preferences';
import { useMoveParticipant } from '@/hooks/useMoveParticipant';
import { usePreference } from '@/hooks/usePreference';
import { useEditedRound } from '@/features/round-entry/hooks/useEditedRound';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import type { SeatScroll } from '@/features/round-entry/hooks/useScrollToSeat';
import { useScrollToSeat } from '@/features/round-entry/hooks/useScrollToSeat';
import { useSubmitRound } from '@/features/round-entry/hooks/useSubmitRound';
import type { TypedScores, TypedState } from '@/features/round-entry/hooks/useTypedScores';
import { useTypedScores } from '@/features/round-entry/hooks/useTypedScores';
import { useValidateRound } from '@/features/round-entry/hooks/useValidateRound';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTemplate } from '@/store/selectors';
import { useServices } from '@/hooks/useServices';
import type { Haptics } from '@/services/ports';
import { useRouteGame } from '@/hooks/useRouteGame';
import type { RoundEnd } from '@/features/round-entry/utils/roundEnd';
import { roundEndOf } from '@/features/round-entry/utils/roundEnd';
import type { RoundSheetDisplay } from '@/features/round-entry/utils/roundSheetDisplay';
import { roundSheetDisplay } from '@/features/round-entry/utils/roundSheetDisplay';
import { announce } from '@/ui/feedback/useAnnounce';
import { useKeyboardCovering } from '@/ui/layout/useKeyboardCovering';
import type { ParticipantId } from '@/domain/game/ids';
import { roundWordingOf } from '@/utils/roundWording';

/** What the free round sheet shows, and what its fields and buttons do. */
export interface RoundSheetView extends RoundSheetDisplay {
  /** Opens the full guide of the catalogue game `catalogId`. */
  readonly openGuide: (catalogId: string) => void;
  /** « Comment compter les points », closed by default; open or closed is remembered for every game. */
  readonly scoringHelp: ScoringHelpState;
  readonly reordering: boolean;
  /** The keyboard is up and the note, guidance and help give way to the cards, but not while reordering, whose switch is the way out. */
  readonly isCompact: boolean;
  readonly scroll: SeatScroll;
  readonly actions: RoundSeatActions;
  readonly toggleReordering: () => void;
  readonly validate: () => void;
  /** Back to the game, the round left unsaved. */
  readonly close: () => void;
}

/** Whether the scoring help is open, and opening or closing it. */
export interface ScoringHelpState {
  readonly open: boolean;
  readonly toggle: () => void;
}

/** What a seat's field, steppers and order buttons do. */
export interface RoundSeatActions {
  readonly type: (participantId: ParticipantId, text: string) => void;
  readonly takeBack: (participantId: ParticipantId, text: string) => void;
  readonly bump: (participantId: ParticipantId, delta: number) => void;
  readonly focus: (participantId: ParticipantId) => void;
  readonly blur: (participantId: ParticipantId) => void;
  readonly move: (position: number, direction: -1 | 1) => void;
}

/** What the seats' actions work on: the round being typed, and the field that has the focus. */
interface SeatActionsInput {
  readonly tr: Dict;
  readonly haptics: Haptics;
  readonly game: Game;
  readonly setup: RoundSetup;
  readonly typed: TypedScores;
  readonly draftOf: (typed: TypedState) => RoundDraft;
  readonly name: NameOf;
  readonly setFocused: Dispatch<SetStateAction<ParticipantId | null>>;
}

/** The typed round the main button acts on. */
interface TypedRound {
  readonly game: Game;
  readonly draft: RoundDraft;
  readonly end: RoundEnd | undefined;
  readonly name: NameOf;
  readonly save: () => void;
}

/** The main button, and the scroll it uses to bring a flagged score into view. */
interface TypedValidator {
  readonly validate: (round: Readonly<TypedRound>) => void;
  readonly scroll: SeatScroll;
}

/**
 * The free round sheet of the route's game: typed scores, the round they make, its save. Unavailable when the game is gone, finished
 * (for a new round) or counted by finish order, whose points are the seats minus the place. `edit` is the 1-based index of the round corrected.
 */
export function useRoundSheetScreen(): RoundSheetView | UnavailableSheetView {
  const tr = useT();
  const router = useRouter();
  const { device, roundDrafts } = useServices();
  const { id, game } = useRouteGame();
  const editIndex = useEditedRound();
  const { submit, saving } = useSubmitRound(id);
  const { validate: validateTyped, scroll } = useValidateTyped();
  const move = useMoveParticipant(game);
  const name = useParticipantName();
  const catalogId = useTemplate(game?.templateId)?.catalogId;
  const typed = useTypedScores(game, editIndex, roundDrafts);
  const [focused, setFocused] = useState<ParticipantId | null>(null);
  const [reordering, setReordering] = useState(false);
  const scoringHelp = useScoringHelp();
  const keyboardUp = useKeyboardCovering();
  const close = (): void => router.back();
  if (!game) return { unavailable: 'missing', close };
  if (isFinishOrder(game.rulesSnapshot)) return { unavailable: 'wrongSheet', close };
  if (game.status === 'finished' && editIndex === undefined) return { unavailable: 'finished', close };

  const setup = roundSetup(game, editIndex);
  const draftOf = ({ texts, entered }: TypedState): RoundDraft => roundDraft(game, { setup, text: texts, entered });
  const draft = draftOf(typed);
  const end = roundEndOf(game, draft, name);
  // Works on the scores as they stand at the press, which can come before the last point is drawn.
  const validate = (): void => {
    const pressed = draftOf(typed.latest());
    const save = (): void => submit(pressed.scores, setup.isEditing ? { replaceIndex: setup.roundNumber } : {}, () => roundDrafts.clear(game.id));
    validateTyped({ game, draft: pressed, end: roundEndOf(game, pressed, name), name, save });
  };

  return {
    ...roundSheetDisplay({ tr, game, catalogId, setup, draft, end, texts: typed.texts, entered: typed.entered, focused, saving, name }),
    openGuide: (guideId) => router.push({ pathname: '/games/guide', params: { catalogId: guideId, rulesOnly: '1' } }),
    scoringHelp,
    reordering,
    isCompact: keyboardUp && !reordering,
    scroll,
    actions: { ...seatActions({ tr, haptics: device.haptics, game, setup, typed, draftOf, name, setFocused }), move },
    toggleReordering: () => setReordering((r) => !r),
    validate,
    close,
  };
}

/** The main button: with a score to fix it says which and scrolls to it, the focus staying on the button; otherwise it validates the round. */
function useValidateTyped(): TypedValidator {
  const tr = useT();
  const scroll = useScrollToSeat();
  const validateRound = useValidateRound();
  const validate = ({ game, draft, end, name, save }: Readonly<TypedRound>): void => {
    const [first] = draft.problems;
    if (first) {
      announce(problemsText(tr, game, draft, name));
      scroll.scrollTo(first.participantId);
      return;
    }
    validateRound({ end, save });
  };
  return { validate, scroll };
}

/** The scoring help's open or closed state, a preference shared by every game. */
function useScoringHelp(): ScoringHelpState {
  const [state, setState] = usePreference(SCORING_HELP);
  const open = state === 'open';
  return { open, toggle: () => setState(open ? 'closed' : 'open') };
}

/** What keeps the round from being saved, one line per seat. */
function problemsText(tr: Dict, game: Game, draft: RoundDraft, name: NameOf): string {
  return draft.problems.map((pb) => tr.common.labelled(name(seatOf(game, pb.participantId)), tr.errors[pb.error])).join('\n');
}

/** What a seat's field and buttons do; a score a button changes is said with the seat's new total, one typed is echoed by the field. */
function seatActions({ tr, haptics, game, setup, typed, draftOf, name, setFocused }: Readonly<SeatActionsInput>): Omit<RoundSeatActions, 'move'> {
  const setByButton = (participantId: ParticipantId, score: number) => {
    typed.setScore(participantId, String(score));
    const total = roundWordingOf(tr, game.rulesSnapshot).stepped(
      tr.format.score(score),
      tr.format.score(addToTotal(totalOf(setup.before, participantId), score, game.rulesSnapshot))
    );
    announce(tr.common.labelled(name(seatOf(game, participantId)), total));
  };
  return {
    type: typed.setScore,
    takeBack: typed.takeBackScore,
    bump: (participantId, delta) => {
      const { parsed } = draftOf(typed.latest());
      setByButton(participantId, clampScore((parsed[participantId] ?? 0) + delta, game.rulesSnapshot));
      haptics.selection();
    },
    focus: setFocused,
    blur: (participantId) => setFocused((f) => (f === participantId ? null : f)),
  };
}
