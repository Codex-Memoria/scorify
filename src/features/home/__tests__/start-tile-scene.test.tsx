import { createRef } from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { TileShape } from '@/features/home/components/StartTile';
import { StartTile } from '@/features/home/components/StartTile';
import { TILE_SCENES } from '@/features/home/utils/tileScenes';
import { hostChildren } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { resetApp } from '@/test/testApp';
import { SPACE, TYPE } from '@/theme/scale';
import { glyphRoomPt } from '@/ui/typography/glyphRoom';

const TITLE = 'Quick\ngame';
/** The room the title's box takes above its text, for its glyphs to draw into. */
const TITLE_ROOM_PT = glyphRoomPt(TYPE.headline, 'tight');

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
