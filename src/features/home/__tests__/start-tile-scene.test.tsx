import React, { createRef } from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { TileShape } from '@/features/home/components/StartTile';
import { StartTile } from '@/features/home/components/StartTile';
import { TILE_SCENES } from '@/features/home/utils/tileScenes';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { resetApp } from '@/test/testApp';
import { SPACE, TYPE } from '@/theme/scale';
import { glyphRoomPt } from '@/ui/typography/glyphRoom';

const TITLE = 'Quick\ngame';
/** What a wide tile shows of `TITLE`. */
const ONE_LINE_TITLE = 'Quick game';
/** The room the title's box takes above its text, for its glyphs to draw into. */
const TITLE_ROOM_PT = glyphRoomPt(TYPE.headline, 'tight');

const SHAPES = [
  { shape: 'square', title: TITLE, titleTopPt: 96 },
  { shape: 'wide', title: ONE_LINE_TITLE, titleTopPt: 126 },
] as const;

beforeEach(() => {
  resetApp();
});

async function renderTile(shape: TileShape = 'square'): Promise<void> {
  await renderInTheme(
    'classic',
    <StartTile
      label="Start a quick game"
      title={TITLE}
      shape={shape}
      fill="#123456"
      ink="#ffffff"
      scene={TILE_SCENES.classic.quick}
      tourTarget={{ ref: createRef(), collapsable: false, onLayout: () => undefined }}
      onPress={() => undefined}
    />
  );
}

/** Lays the title out as a phone does after the first render, its text's top at `titleTopPt`; Jest never does. */
async function layOutTitle(titleTopPt: number, title = TITLE): Promise<void> {
  const layout = { x: 16, y: titleTopPt - TITLE_ROOM_PT, width: 120, height: 48 + 2 * TITLE_ROOM_PT };
  await fireEvent(screen.getByText(title), 'layout', { nativeEvent: { layout } });
}

/** The box of the scene, which the tile draws first, hidden from screen readers. */
const sceneBox = (): TestInstance | undefined =>
  hostChildren(screen.getByRole('button', { name: 'Start a quick game' })).find((child) => child.props['aria-hidden'] === true);

describe('the scene of a start tile', () => {
  it('waits for the title to be laid out', async () => {
    await renderTile();

    expect(sceneBox()).toBeUndefined();
    expect(screen.getByText(TITLE)).toBeOnTheScreen();
  });

  it.each(SHAPES)('fills a $shape tile from its top edge to a gap above the title, cropped by its bottom', async ({ shape, title, titleTopPt }) => {
    await renderTile(shape);

    await layOutTitle(titleTopPt, title);

    const box = sceneBox();
    expect(box && styleOf(box)).toEqual({ position: 'absolute', top: 0, left: 0, right: 0, height: titleTopPt - SPACE.sm });
    // expo-image resolves `top` to the top edge, centred across.
    expect(box && hostChildren(box)[0]?.props).toMatchObject({ contentFit: 'cover', contentPosition: { top: 0, left: '50%' } });
  });

  it('shrinks when the title rises, as at a larger text size', async () => {
    await renderTile();
    await layOutTitle(96);

    await layOutTitle(69);

    const box = sceneBox();
    expect(box && styleOf(box).height).toBe(69 - SPACE.sm);
  });

  it('is left out when the title leaves it no room', async () => {
    await renderTile();

    await layOutTitle(SPACE.sm);

    expect(sceneBox()).toBeUndefined();
  });

  it('lets the touch through to the tile', async () => {
    await renderTile();

    await layOutTitle(96);

    expect(sceneBox()?.props.pointerEvents).toBe('none');
  });
});
