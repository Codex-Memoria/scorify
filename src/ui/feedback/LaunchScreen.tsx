import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeOut, useReducedMotion } from 'react-native-reanimated';
import { decorative } from '@/ui/decorative';
import { LAUNCH_ANIMATION, LAUNCH_ANIMATION_MS, LAUNCH_BACKGROUND, LAUNCH_HEIGHT_PT, LAUNCH_WIDTH_PT } from './launchAnimation';

/** How long the still first frame stays on screen when the phone asks for reduced motion. */
const REDUCED_MOTION_HOLD_MS = 1100;
/** How long the screen waits for the first frame before it gives up, so a broken image never holds the user. */
const FIRST_FRAME_CAP_MS = 4000;
/** How long the screen fades out once it goes. */
const FADE_OUT_MS = 350;

/**
 * What the launch screen reports to the root layout; `onFailure` must stay stable or the first-frame wait restarts,
 * and `onGone` or it is called again after the screen has gone.
 */
export interface LaunchScreenProps {
  /** Called once, as the screen starts to fade: after the hold, or at once when the animation fails. */
  readonly onGone: () => void;
  /** Called when the animation fails to load or to show in time; the screen then goes at once. */
  readonly onFailure: (error: Error) => void;
}

/**
 * Launch screen: the logo animation plays on the brand background, the same in every theme, then fades onto home.
 * It takes the native splash screen's place once its first frame is on screen, and the hold counts from there.
 */
export function LaunchScreen({ onGone, onFailure }: Readonly<LaunchScreenProps>): React.JSX.Element | null {
  const shouldReduceMotion = useReducedMotion();
  const { isVisible, onDisplay, fail } = useLaunchHold({ onGone, onFailure }, shouldReduceMotion ? REDUCED_MOTION_HOLD_MS : LAUNCH_ANIMATION_MS);
  if (!isVisible) return null;
  return (
    <Animated.View
      {...decorative}
      exiting={FadeOut.duration(FADE_OUT_MS)}
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: LAUNCH_BACKGROUND, alignItems: 'center', justifyContent: 'center' }]}
    >
      {/* Mounted after the root's light bar, so these dark icons show while the brand background does. */}
      <StatusBar style="dark" />
      <Image
        source={LAUNCH_ANIMATION}
        autoplay={!shouldReduceMotion}
        contentFit="contain"
        onDisplay={onDisplay}
        onError={({ error }) => fail(new Error('The launch animation failed to load', { cause: error }))}
        style={{ width: LAUNCH_WIDTH_PT, height: LAUNCH_HEIGHT_PT }}
      />
    </Animated.View>
  );
}

/** Whether the launch screen still shows, and what its animation reports. */
interface LaunchHold {
  readonly isVisible: boolean;
  readonly onDisplay: () => void;
  /** Takes the screen away at once and reports why. */
  readonly fail: (error: Error) => void;
}

/**
 * When the launch screen goes: `holdMs` after its first frame shows, or at once on a failure, a first frame later than
 * FIRST_FRAME_CAP_MS included. It hands over from the native splash screen, and tells its owner once as it goes.
 */
function useLaunchHold({ onGone, onFailure }: Readonly<LaunchScreenProps>, holdMs: number): LaunchHold {
  const [isVisible, setIsVisible] = useState(true);
  const [isDisplayed, setIsDisplayed] = useState(false);
  const isHandedOver = isDisplayed || !isVisible;
  const fail = (error: Error): void => {
    onFailure(error);
    setIsVisible(false);
  };

  useEffect(() => {
    if (!isDisplayed) return undefined;
    const timer = setTimeout(() => setIsVisible(false), holdMs);
    return () => clearTimeout(timer);
  }, [isDisplayed, holdMs]);

  // `onFailure` is the caller's stable callback: a new one would restart the wait.
  useEffect(() => {
    if (isDisplayed || !isVisible) return undefined;
    const timer = setTimeout(() => {
      onFailure(new Error('The launch animation did not display in time'));
      setIsVisible(false);
    }, FIRST_FRAME_CAP_MS);
    return () => clearTimeout(timer);
  }, [isDisplayed, isVisible, onFailure]);

  // The native splash screen stays up until the first frame, laid out to match it, can take over; also when it never comes.
  useEffect(() => {
    if (isHandedOver) SplashScreen.hide();
  }, [isHandedOver]);

  // Every way out, the hold or a failure, goes through `isVisible`, so the owner hears of it once.
  useEffect(() => {
    if (!isVisible) onGone();
  }, [isVisible, onGone]);

  return { isVisible, onDisplay: () => setIsDisplayed(true), fail };
}
