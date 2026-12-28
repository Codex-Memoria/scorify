import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Celebration } from '@/features/play/components/Celebration';
import { animatedStyleOf } from '@/test/animatedStyle';
import { celebrationLayer, haloCount, layOutCelebration } from '@/test/celebrationLayer';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';

// The phone's reduce-motion setting, as Reanimated reads it.
let mockReducedMotion = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual<object>('react-native-reanimated'),
  useReducedMotion: () => mockReducedMotion,
}));

afterEach(() => {
  mockReducedMotion = false;
});

/** What the layer draws: the light, then one view per confetto. */
const drawn = (): number => React.Children.toArray(celebrationLayer().props.children).flat().length;

/** What a confetto's animated style says of its dimming and its turn on itself. */
interface ConfettoStyle {
  readonly opacity: number;
  readonly scaleY: number;
}

/** The animated style of each confetto, once the layer is laid out. */
function confettiStyles(): ConfettoStyle[] {
  return hostChildren(celebrationLayer())
    .slice(1)
    .map((piece) => {
      const style = animatedStyleOf(piece);
      const transform = required(style.transform, 'the confetto transform');
      return { opacity: style.opacity, scaleY: Number(transform.find((step) => 'scaleY' in step)?.scaleY) };
    });
}

describe('celebration', () => {
  it('draws nothing until it knows its size, then the light and 18 confetti', async () => {
    await renderApp(<Celebration winnersAt={[0.5]} />);
    expect(drawn()).toBe(0);

    await layOutCelebration();

    expect(drawn()).toBe(19);
  });

  it('lights each winner with a halo', async () => {
    await renderApp(<Celebration winnersAt={[0.5, 0.2]} />);

    await layOutCelebration();

    expect(haloCount()).toBe(2);
  });

  it('lights no halo when nobody is given', async () => {
    await renderApp(<Celebration winnersAt={[]} />);

    await layOutCelebration();

    expect(haloCount()).toBe(0);
  });

  it('draws the confetti, each at rest, flat and dim, when the phone asks for reduced motion', async () => {
    mockReducedMotion = true;
    await renderApp(<Celebration winnersAt={[0.5]} />);

    await layOutCelebration();

    expect(drawn()).toBe(19);
    expect(confettiStyles()).toEqual(Array.from({ length: 18 }, () => ({ opacity: 0.45, scaleY: 1 })));
  });

  it('turns the confetti on themselves otherwise', async () => {
    await renderApp(<Celebration winnersAt={[0.5]} />);

    await layOutCelebration();

    expect(confettiStyles().some((style) => style.scaleY !== 1)).toBe(true);
  });
});
