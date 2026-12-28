import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import type { HostElement } from '@/test/hostElements';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import type { ThemeId } from '@/theme/theme.types';
import { themeList } from '@/theme/themes';
import { ThemeBackdrop } from '@/ui/ThemeBackdrop';

afterEach(() => {
  jest.restoreAllMocks();
});

/** Themes with a drawn texture; vault's terminal effects live in the components that use them. */
const withScenes = themeList.filter(({ effects: fx }) => fx?.starfield || fx?.woodGrain);

interface Band {
  readonly widthPt: number;
  readonly heightPt: number;
  readonly seed: number;
}

/** A header-sized band, laid out at 320 × 180. */
const HEADER: Band = { widthPt: 320, heightPt: 180, seed: 4 };

/** Draws the backdrop of `themeId` in a band, before any layout. */
async function renderBackdrop(themeId: ThemeId, seed: number = HEADER.seed): Promise<void> {
  await renderInTheme(
    themeId,
    <View testID="band">
      <ThemeBackdrop seed={seed} />
    </View>
  );
}

/** The layers the backdrop put in the band. */
function layersOf(): HostElement[] {
  return hostChildren(screen.getByTestId('band'));
}

/** Draws the backdrop of `themeId` in `band` and lays it out. */
async function backdropIn(themeId: ThemeId, { widthPt, heightPt, seed }: Readonly<Band> = HEADER): Promise<void> {
  await renderBackdrop(themeId, seed);
  for (const layer of layersOf()) {
    if (layer.props.onLayout) await fireEvent(layer, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: widthPt, height: heightPt } } });
  }
}

/** The drawing as the renderer serialises it, to tell one scene from another. */
const drawing = (): string => JSON.stringify(screen.toJSON());

/** How many times the renderer serialised a shape of react-native-svg, which renders as RNSVG host views. */
const shapesNamed = (name: string): number => drawing().split(name).length - 1;

describe('theme backdrop', () => {
  it.each(withScenes.map((t) => t.id))('draws the %s scenes once laid out', async (themeId) => {
    await backdropIn(themeId);

    expect(drawing()).toContain('RNSVGSvgView');
  });

  it.each(withScenes.map((t) => t.id))('draws nothing of the %s scenes before they are laid out', async (themeId) => {
    await renderBackdrop(themeId);

    expect(drawing()).not.toContain('RNSVGSvgView');
  });

  it.each(withScenes.map((t) => t.id))('keeps the %s scenes out of reach of touch and of screen readers', async (themeId) => {
    await renderBackdrop(themeId);

    const layers = layersOf();

    expect(layers).not.toHaveLength(0);
    expect(layers.map((layer) => [layer.props['aria-hidden'], styleOf(layer).pointerEvents ?? layer.props.pointerEvents])).toEqual(
      layers.map(() => [true, 'none'])
    );
  });

  it.each(['galaxy', 'wood'] as const)('draws the same %s scene for the same seed, and another for another seed', async (themeId) => {
    await backdropIn(themeId);
    const scene = drawing();
    await screen.unmount();
    await backdropIn(themeId);
    const again = drawing();
    await screen.unmount();
    await backdropIn(themeId, { ...HEADER, seed: HEADER.seed + 1 });

    expect(again).toBe(scene);
    expect(drawing()).not.toBe(scene);
  });

  it.each(['pixel', 'ancient'] as const)('draws no figure in a %s header, where it would cover the timer and the view switch', async (themeId) => {
    await backdropIn(themeId);

    expect(drawing()).not.toContain('RNSVGSvgView');
  });
});

describe('starfield', () => {
  /** The stars that glow, the views beside the Svg that draws the still ones. */
  const glowingStars = (): HostElement[] =>
    layersOf().flatMap((layer) => hostChildren(layer).filter((child) => styleOf(child).boxShadow !== undefined));

  it('makes about a third of the stars glow', async () => {
    await backdropIn('galaxy');

    expect(glowingStars()).toHaveLength(8);
  });

  it('makes at most 18 stars glow, however large the area', async () => {
    await backdropIn('galaxy', { widthPt: 1000, heightPt: 1000, seed: HEADER.seed });

    expect(glowingStars()).toHaveLength(18);
  });
});

describe('wood grain', () => {
  it('draws a knot and no grain line in a band too small for a line', async () => {
    await backdropIn('wood', { widthPt: 40, heightPt: 4, seed: HEADER.seed });

    expect(shapesNamed('RNSVGPath')).toBe(0);
    expect(shapesNamed('RNSVGEllipse')).toBe(2);
  });
});
