import type { TourStepId } from '@/domain/tour/tourSteps';
import type { TourState } from '@/domain/tour/tourState';
import { currentStep } from '@/domain/tour/tourState';
import type { TrialCast } from '@/domain/tour/trialCast';
import type { Dict } from '@/i18n';

/** What a bubble says: its title and its text. */
export interface TourCopy {
  readonly title: string;
  readonly text: string;
}

/** The trial game's other seats and the user's own player, by name, as the last bubbles quote them. */
export interface TrialWords {
  readonly cast: TrialCast;
  readonly playerName: string;
}

/** What the bubbles quote: the games the app offers and, once the trial game exists, who sits at its table. */
export interface TourWords {
  readonly gameCount: number;
  readonly trial: TrialWords | undefined;
}

/** The words of `step`'s bubble; the steps from `settings` to `history` are titled by the name their target carries on screen. */
export function tourCopy(step: TourStepId, tr: Dict, words: Readonly<TourWords>): TourCopy {
  const { steps } = tr.tour;
  switch (step) {
    case 'declined':
      return { title: tr.tour.declinedTitle, text: tr.tour.declinedText(tr.home.settings, tr.feedback.section) };
    case 'settings':
      return { title: tr.home.settings, text: steps.settings };
    case 'fromGame':
      return { title: tr.home.fromGame, text: steps.fromGame(words.gameCount) };
    case 'quick':
      return { title: tr.home.quick, text: steps.quick };
    case 'running':
      return { title: tr.home.running, text: steps.running };
    case 'players':
      return { title: tr.tabs.players, text: steps.players };
    case 'games':
      return { title: tr.tabs.games, text: steps.games };
    case 'history':
      return { title: tr.tabs.history, text: steps.history };
    case 'createPlayer':
      return { title: tr.tour.playerTitle, text: steps.createPlayer };
    case 'scoreTable':
      return { title: tr.tour.scoreTableTitle, text: steps.scoreTable };
    case 'scoreChart':
      return { title: tr.tour.scoreChartTitle, text: steps.scoreChart };
    case 'lastRound':
      return { title: tr.tour.lastRoundTitle, text: steps.lastRound };
    case 'result':
      return { title: tr.tour.resultTitle, text: steps.result };
    case 'allDone': {
      const { cast, playerName } = madeTrial(words);
      return { title: tr.tour.allDoneTitle, text: steps.allDone(cast.first, cast.second, cast.guest, playerName) };
    }
  }
}

/**
 * The label of the bubble's button: `common.ok` ("Done" in English) for a lone bubble, the action's name for a step that opens a
 * screen or asks a choice, else the closing word or "Next".
 */
export function tourButtonLabel(state: Readonly<TourState>, tr: Dict, words: Readonly<TourWords>): string {
  if (state.steps.length === 1) return tr.common.ok;
  const step = currentStep(state);
  if (step === 'createPlayer') return tr.tour.playerButton;
  if (step === 'lastRound') return tr.tour.lastRoundButton;
  if (step === 'allDone') return tr.tour.keepButton(madeTrial(words).playerName);
  return tr.tour.next;
}

/** The label of the last bubble's other button, which has the player created for the tour deleted with its trial game. */
export function tourDropLabel(tr: Dict, words: Readonly<TourWords>): string {
  return tr.tour.dropButton(madeTrial(words).playerName);
}

/** « 2 of 7 » for a tour of several steps; none for a lone bubble, which has nothing to count. */
export function tourCounter(state: Readonly<TourState>, tr: Dict): string | undefined {
  return state.steps.length > 1 ? tr.tour.counter(state.index + 1, state.steps.length) : undefined;
}

/** The trial game's words, which a bubble that quotes them is not shown without: the tour made the game before its steps. */
function madeTrial({ trial }: Readonly<TourWords>): TrialWords {
  if (!trial) throw new Error('A bubble quotes the trial game before the tour made it');
  return trial;
}
