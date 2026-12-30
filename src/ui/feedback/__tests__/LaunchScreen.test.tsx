import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { hostChildren } from '@/test/hostElements';
import { required } from '@/test/required';
import { LaunchScreen } from '@/ui/feedback/LaunchScreen';
import { LAUNCH_ANIMATION_MS } from '@/ui/feedback/launchAnimation';

/** The phone's reduce-motion setting, as Reanimated reads it. */
let mockReducedMotion = false;
/** The styles of the status bars on screen, in the order they mounted. */
const mockBars: string[] = [];
/** How many times the native splash screen was told to hide. */
let mockSplashHides = 0;

// Reanimated's animated view takes its transition props to the native side and hands the host none: a plain view shows what it was given.
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual<{ default: object }>('react-native-reanimated');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { __esModule: true, ...actual, default: { ...actual.default, View }, useReducedMotion: () => mockReducedMotion };
});

// A bar counts while it is mounted, as the real one holds its style while it is.
jest.mock('expo-status-bar', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    StatusBar: ({ style }: { readonly style: string }) => {
      useEffect(() => {
        mockBars.push(style);
        return () => {
          mockBars.splice(mockBars.indexOf(style), 1);
        };
      }, [style]);
      return null;
    },
  };
});

jest.mock('expo-splash-screen', () => ({
  hide: () => {
    mockSplashHides += 1;
  },
}));

/** The short hold of the still first frame, and how long the screen waits for a first frame: the launch screen keeps both to itself. */
const REDUCED_MOTION_HOLD_MS = 1100;
const FIRST_FRAME_CAP_MS = 4000;

const failures: Error[] = [];
const onFailure = (error: Error): void => void failures.push(error);
/** How many times the screen told its owner it was gone. */
let goneCount = 0;
const onGone = (): void => void (goneCount += 1);

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  mockReducedMotion = false;
  mockBars.length = 0;
  mockSplashHides = 0;
  failures.length = 0;
  goneCount = 0;
});

/** The launch screen's frame and the animation inside it. */
async function renderLaunchScreen(): Promise<{ readonly frame: TestInstance; readonly animation: TestInstance }> {
  await render(<LaunchScreen onGone={onGone} onFailure={onFailure} />);
  const frame = required(screen.root, 'the launch screen');
  return { frame, animation: required(hostChildren(frame)[0], 'the animation') };
}

const wait = (durationMs: number): Promise<void> => act(async () => jest.advanceTimersByTime(durationMs));

/** The first frame reaching the screen, as expo-image reports it. */
const display = (animation: TestInstance): Promise<void> => fireEvent(animation, 'display');

/** The image failing to load, as the native view reports it: the payload inside `nativeEvent`. */
const failToLoad = (animation: TestInstance): Promise<void> => fireEvent(animation, 'error', { nativeEvent: { error: 'decoder refused it' } });

describe('launch screen', () => {
  it('tells its owner once it goes after the hold, and only once', async () => {
    const { animation } = await renderLaunchScreen();
    await display(animation);

    await wait(LAUNCH_ANIMATION_MS - 1);
    expect(goneCount).toBe(0);

    await wait(1);
    await wait(LAUNCH_ANIMATION_MS);
    expect(goneCount).toBe(1);
  });

  it('shows the first frame only, and goes sooner, when the phone reduces motion', async () => {
    mockReducedMotion = true;
    const { frame, animation } = await renderLaunchScreen();
    await display(animation);

    expect(animation.props).toMatchObject({ autoplay: false });

    await wait(REDUCED_MOTION_HOLD_MS - 1);
    expect(frame).toBeOnTheScreen();

    await wait(1);
    expect(frame).not.toBeOnTheScreen();
  });

  it('reports a failed load once, whatever the wait for a first frame that never comes', async () => {
    const { animation } = await renderLaunchScreen();

    await failToLoad(animation);
    await wait(FIRST_FRAME_CAP_MS);

    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatchObject({ message: 'The launch animation failed to load' });
  });

  it('goes when the first frame never comes, and says so', async () => {
    const { frame } = await renderLaunchScreen();

    await wait(FIRST_FRAME_CAP_MS - 1);
    expect(frame).toBeOnTheScreen();
    expect(failures).toEqual([]);

    await wait(1);
    expect(frame).not.toBeOnTheScreen();
    expect(failures).toHaveLength(1);
  });

  it('keeps the native splash screen up until the first frame shows, then hides it', async () => {
    const { animation } = await renderLaunchScreen();
    await wait(FIRST_FRAME_CAP_MS - 1);
    expect(mockSplashHides).toBe(0);

    await display(animation);

    expect(mockSplashHides).toBe(1);
    await wait(LAUNCH_ANIMATION_MS);
    expect(mockSplashHides).toBe(1);
  });

  it('hides the native splash screen when there is no first frame to take over', async () => {
    const { animation } = await renderLaunchScreen();

    await failToLoad(animation);

    expect(mockSplashHides).toBe(1);
  });
});
