import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { SceneLayer } from '@/ui/scenes/SceneLayer';
import { Starfield } from '@/ui/scenes/Starfield';
import { WoodScene } from '@/ui/scenes/WoodScene';

/** `seed` varies the scenes from one place to another. */
export interface ThemeBackdropProps {
  readonly seed: number;
}

/**
 * The textures the active theme enables, stars or wood grain, layered over the parent (which must clip
 * its overflow). Textures only: a figure would land on a header band's controls, whose fills are translucent.
 */
export function ThemeBackdrop({ seed }: Readonly<ThemeBackdropProps>): React.JSX.Element | null {
  const fx = useTheme().effects;
  if (!fx) return null;
  return (
    <>
      {fx.starfield ? <Starfield seed={seed} /> : null}
      {fx.woodGrain ? <WoodLayer seed={seed} /> : null}
    </>
  );
}

/** The wood grain drawn to the parent's measured size, once it is known. */
function WoodLayer({ seed }: Readonly<ThemeBackdropProps>): React.JSX.Element {
  return <SceneLayer>{(size) => <WoodScene {...size} seed={seed} />}</SceneLayer>;
}
