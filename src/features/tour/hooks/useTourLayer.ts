import { useEffect, useEffectEvent, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useRouter } from 'expo-router';
import { OFFERED_GAMES } from '@/catalog/list';
import type { HeldLayerState } from '@/domain/tour/tourLayerState';
import { currentStep, hasClosingButton } from '@/domain/tour/tourState';
import type { TourState } from '@/domain/tour/tourState';
import type { TourStepId } from '@/domain/tour/tourSteps';
import { isTrialStep, opensOf, targetOf } from '@/domain/tour/tourSteps';
import type { TourExit } from '@/features/tour/hooks/useTourExit';
import { useTourExit } from '@/features/tour/hooks/useTourExit';
import { useTourHole } from '@/features/tour/hooks/useTourHole';
import { useTrialDeadline } from '@/features/tour/hooks/useTrialDeadline';
import { hrefOf } from '@/features/tour/utils/tourScreens';
import { tourButtonLabel, tourCopy, tourCounter, tourDropLabel } from '@/features/tour/utils/tourCopy';
import type { TourCopy, TourWords } from '@/features/tour/utils/tourCopy';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import type { Rect } from '@/lib/rect';
import { usePlayer } from '@/store/selectors';

/** A button of the bubble. */
export interface TourButton {
  readonly label: string;
  readonly onPress: () => void;
}

/** What the bubble layer shows for a step of the tour, and what its buttons do. */
export interface TourLayerModel {
  /** The target's place in the window; undefined until it is measured, when nothing shows yet. */
  readonly hole: Rect | undefined;
  readonly copy: TourCopy;
  /** The step's place in the tour; undefined on a lone bubble. */
  readonly counter: string | undefined;
  /** The bubble's button: goes on to the next step, opens the screen the step is about, or keeps the player of the last one. */
  readonly primary: TourButton;
  /** The other choice of the last bubble, which has the player deleted with the trial game; none on the other bubbles. */
  readonly secondary: TourButton | undefined;
  readonly quitLabel: string;
  /** What a screen reader says for the quit link, whose short label leaves out what it quits. */
  readonly quitA11y: string;
  /** Whether a link quits the tour: not on the bubble whose button ends it, nor on the one that asks what to keep. */
  readonly canQuit: boolean;
  readonly onQuit: () => void;
}

/**
 * Reads the step of `state` for the layer, its target measured while the layer shows the bubble, and makes Android's
 * back button quit the tour rather than leave the screen under it.
 */
export function useTourLayer(state: Readonly<TourState>, mode: HeldLayerState): TourLayerModel {
  const tr = useT();
  const { errors } = useServices();
  const exit = useTourExit(state);
  const step = currentStep(state);
  // The frames of the wait start once the trial game is made: its steps have no screen to show before.
  const isMakingTrial = isTrialStep(step) && !state.trial;
  const awaitedTarget = isMakingTrial ? undefined : targetOf(step);
  useTrialDeadline(isMakingTrial, exit.quitKeepingPlayer);
  // A layer that takes every touch must never stay with nothing on it: the tour ends rather than hold the screen.
  const hole = useTourHole(awaitedTarget, mode, () => {
    errors.record(new Error(unreachableMessage(step, mode)));
    exit.quitKeepingPlayer();
  });
  useBackToQuit(exit.quitKeepingPlayer);
  const words = useTourWords(state);
  const onPrimary = useStepButton(state, exit);
  return {
    hole,
    copy: tourCopy(step, tr, words),
    counter: tourCounter(state, tr),
    primary: { label: tourButtonLabel(state, tr, words), onPress: onPrimary },
    secondary: step === 'allDone' ? { label: tourDropLabel(tr, words), onPress: exit.quitDroppingPlayer } : undefined,
    quitLabel: tr.tour.quit,
    quitA11y: tr.tour.quitA11y,
    canQuit: state.steps.length > 1 && !hasClosingButton(state),
    onQuit: exit.quitKeepingPlayer,
  };
}

/** The numbers and names the bubbles quote: the games the app offers, and who sits at the trial game's table once it is made. */
function useTourWords({ playerId, trial }: Readonly<TourState>): TourWords {
  const player = usePlayer(playerId);
  return { gameCount: OFFERED_GAMES.length, trial: trial && player ? { cast: trial.cast, playerName: player.name } : undefined };
}

/** Makes Android's back button quit the tour while the layer is up; the screens under it never see it. */
function useBackToQuit(quit: () => void): void {
  // An event, not a dependency: a new quit on each render must not subscribe the handler again.
  const onBack = useEffectEvent(() => {
    quit();
    return true;
  });
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => subscription.remove();
  }, []);
}

/** What a step's button does: opens its screen, once; keeps the player on the last bubble, which asks; or goes on to the next step. */
function useStepButton(state: Readonly<TourState>, exit: Readonly<TourExit>): () => void {
  const { tour } = useServices();
  const router = useRouter();
  // The layer stays up until the screen is shown: a second tap in between must not open a second one.
  const hasOpened = useRef(false);
  const step = currentStep(state);
  const screenToOpen = opensOf(step);
  if (step === 'allDone') return exit.quitKeepingPlayer;
  if (screenToOpen === undefined) return () => tour.next(step);
  return () => {
    if (hasOpened.current) return;
    hasOpened.current = true;
    router.push(hrefOf(screenToOpen, state.trial?.gameId));
  };
}

function unreachableMessage(step: TourStepId, mode: HeldLayerState): string {
  return mode === 'bubble' ? `Tour target ${targetOf(step)} never got a size; tour quit` : `Tour step ${step} never got its screen; tour quit`;
}
