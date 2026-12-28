import type { Dispatch } from 'react';
import { useEffect, useReducer, useRef } from 'react';
import type { ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import type { CoinSide } from '@/domain/game/whoStarts';
import { drawSeat, tossCoin } from '@/domain/game/whoStarts';
import type { Participant } from '@/domain/game/types';
import { useT } from '@/i18n';
import { drawSteps } from '@/features/play/utils/drawSteps';
import type { MissingGameState } from '@/features/play/utils/missingGameState';
import type { CoinVerdict } from '@/features/play/utils/whoStartsLabels';
import { coinVerdict, whoStartsAction } from '@/features/play/utils/whoStartsLabels';
import type { WhoStartsEvent, WhoStartsMode, WhoStartsState } from '@/features/play/utils/whoStartsReducer';
import { WHO_STARTS_INITIAL, whoStartsReducer } from '@/features/play/utils/whoStartsReducer';
import { useServices } from '@/hooks/useServices';
import type { Device } from '@/services/device';
import { useRouteGame } from '@/hooks/useRouteGame';

/** The coin's flight, as a transform the animated view applies. */
export type CoinFlightStyle = ReturnType<typeof useAnimatedStyle<ViewStyle>>;

/** The who-starts screen's seats, state and actions. */
export interface WhoStartsScreenModel {
  readonly kind: 'ready';
  readonly seats: readonly Participant[];
  readonly state: WhoStartsState;
  readonly coinStyle: CoinFlightStyle;
  readonly verdict: CoinVerdict;
  /** The seat drawn, once the draw has stopped. */
  readonly starter: Participant | undefined;
  readonly actionLabel: string;
  readonly chooseMode: (mode: WhoStartsMode) => void;
  readonly toggleCall: (side: CoinSide) => void;
  /** Tosses or draws, as the mode says; ignored while one is under way. */
  readonly tossOrDraw: () => void;
  readonly close: () => void;
}

/** The who-starts screen: its game's draw, or the game gone and closing the sheet. */
export type WhoStartsScreenState = MissingGameState | WhoStartsScreenModel;

type Schedule = (delayMs: number, run: () => void) => void;

/** What a toss or a draw runs on: the screen's state, its timers, and the phone's chance and vibrations. */
interface DrawRun {
  readonly dispatch: Dispatch<WhoStartsEvent>;
  readonly schedule: Schedule;
  readonly device: Pick<Device, 'random' | 'haptics'>;
  readonly reduceMotion: boolean;
  /** Called once the coin has landed or the seat is drawn, so a new tap counts again. */
  readonly settle: () => void;
}

const TOSS_MS = 1400;
/** Half-turns while the coin flies, an even count so it lands face up and its label reads the right way. */
const HALF_TURNS = 10;
/** How high the coin flies, in points above its rest. */
const LIFT_PT = -110;

/** The game of the route, the coin toss and the seat draw, with their animation and haptics (decision 0007). */
export function useWhoStartsScreen(): WhoStartsScreenState {
  const tr = useT();
  const router = useRouter();
  const { device } = useServices();
  const { game } = useRouteGame();
  const [state, dispatch] = useReducer(whoStartsReducer, WHO_STARTS_INITIAL);
  // `state.busy` waits for the next render; two taps before it would start two tosses (as useAction guards).
  const inFlight = useRef(false);
  const schedule = useTimers();
  const { coinStyle, fly } = useCoinFlight();
  const reduceMotion = useReducedMotion();
  const close = (): void => router.back();

  if (!game) return { kind: 'missing', close };
  const seats = game.participants;

  const settle = (): void => {
    inFlight.current = false;
  };
  const run: DrawRun = { dispatch, schedule, device, reduceMotion, settle };

  return {
    kind: 'ready',
    seats,
    state,
    coinStyle,
    verdict: coinVerdict(tr, state.coin, state.call),
    starter: state.drawn === undefined ? undefined : seats[state.drawn],
    actionLabel: whoStartsAction(tr, state),
    chooseMode: (mode) => dispatch({ type: 'modeChosen', mode }),
    toggleCall: (side) => dispatch({ type: 'callToggled', side }),
    // A toss or a draw in flight ignores new taps, so the animation is never cut short.
    tossOrDraw: () => {
      if (inFlight.current) return;
      inFlight.current = true;
      if (state.mode === 'coin') toss(run, fly);
      else draw(run, seats.length);
    },
    close,
  };
}

/** Runs callbacks after a delay, all cleared when the screen goes away. */
function useTimers(): Schedule {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (delayMs, run) => {
    timers.current.push(setTimeout(run, delayMs));
  };
}

/** The coin's spin and arc, and how to start them for a flight of `durationMs`. */
function useCoinFlight(): { coinStyle: CoinFlightStyle; fly: (durationMs: number) => void } {
  const turn = useSharedValue(0);
  const lift = useSharedValue(0);
  const coinStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { perspective: 600 }, { rotateX: `${turn.value * 180}deg` }],
  }));
  const fly = (durationMs: number): void => {
    turn.set(0);
    turn.set(withTiming(HALF_TURNS, { duration: durationMs, easing: Easing.out(Easing.cubic) }));
    lift.set(
      withSequence(
        withTiming(LIFT_PT, { duration: durationMs / 2, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: durationMs / 2, easing: Easing.in(Easing.quad) })
      )
    );
  };
  return { coinStyle, fly };
}

/** Tosses the coin: it flies, then lands on the side chance gave. */
function toss({ dispatch, schedule, device, reduceMotion, settle }: Readonly<DrawRun>, fly: (durationMs: number) => void): void {
  const side = tossCoin(device.random());
  const durationMs = reduceMotion ? 0 : TOSS_MS;
  dispatch({ type: 'tossStarted' });
  fly(durationMs);
  schedule(durationMs, () => {
    dispatch({ type: 'coinLanded', side });
    settle();
    device.haptics.success();
  });
}

/** Draws a seat: the highlight laps the seats and slows down, its last step on the seat drawn. */
function draw({ dispatch, schedule, device, reduceMotion, settle }: Readonly<DrawRun>, seatCount: number): void {
  if (seatCount === 0) {
    settle();
    return;
  }
  const seatIndex = drawSeat(device.random(), seatCount);
  dispatch({ type: 'drawStarted' });
  const steps = reduceMotion ? [{ index: seatIndex, durationMs: 0 }] : drawSteps(seatCount, seatIndex);
  let atMs = 0;
  for (const step of steps) {
    schedule(atMs, () => {
      dispatch({ type: 'seatLit', index: step.index });
      device.haptics.selection();
    });
    atMs += step.durationMs;
  }
  schedule(atMs, () => {
    dispatch({ type: 'seatDrawn', index: seatIndex });
    settle();
    device.haptics.success();
  });
}
