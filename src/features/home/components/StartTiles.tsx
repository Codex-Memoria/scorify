import React from 'react';
import type { TileShape } from '@/features/home/components/StartTile';
import { StartTile } from '@/features/home/components/StartTile';
import { TILE_SCENES } from '@/features/home/utils/tileScenes';
import { useTourTarget } from '@/hooks/useTourTarget';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';

/** Where each way to start leads. */
export interface StartTilesProps {
  readonly onChooseGame: () => void;
  readonly onQuickGame: () => void;
}

/** The two ways to start, side by side as square tiles or stacked at the largest text size (decision 0015). */
export function StartTiles({ onChooseGame, onQuickGame }: Readonly<StartTilesProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const scenes = TILE_SCENES[th.id];
  const fromGameTarget = useTourTarget('home.fromGame');
  const quickTarget = useTourTarget('home.quick');
  const isStacked = useTextScale() === 'largest';
  const Pair = isStacked ? Column : Row;
  const shape: TileShape = isStacked ? 'wide' : 'square';

  return (
    <Pair gap="lg">
      <StartTile
        tourTarget={fromGameTarget}
        label={tr.home.fromGame}
        title={tr.home.fromGameBreak}
        shape={shape}
        fill={th.colors.hero}
        ink={th.colors.onHero}
        scene={scenes.fromGame}
        onPress={onChooseGame}
      />
      <StartTile
        tourTarget={quickTarget}
        label={tr.home.quick}
        title={tr.home.quickBreak}
        shape={shape}
        fill={th.colors.primary}
        ink={th.colors.onPrimary}
        scene={scenes.quick}
        onPress={onQuickGame}
      />
    </Pair>
  );
}
