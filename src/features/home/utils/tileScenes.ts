import type { ThemeId } from '@/theme/theme.types';

/** The two scenes of a theme, one for each start tile, as the asset ids `require` gives. */
export interface TileScenes {
  readonly fromGame: number;
  readonly quick: number;
}

/** Each theme's 2:1 scenes. Every `require` stays a literal path so Metro bundles the file. */
export const TILE_SCENES: Readonly<Record<ThemeId, TileScenes>> = {
  ancient: {
    fromGame: require('@/assets/themes/ancient/tile-from-game.webp'),
    quick: require('@/assets/themes/ancient/tile-quick.webp'),
  },
  candy: {
    fromGame: require('@/assets/themes/candy/tile-from-game.webp'),
    quick: require('@/assets/themes/candy/tile-quick.webp'),
  },
  cards: {
    fromGame: require('@/assets/themes/cards/tile-from-game.webp'),
    quick: require('@/assets/themes/cards/tile-quick.webp'),
  },
  classic: {
    fromGame: require('@/assets/themes/classic/tile-from-game.webp'),
    quick: require('@/assets/themes/classic/tile-quick.webp'),
  },
  contrast: {
    fromGame: require('@/assets/themes/contrast/tile-from-game.webp'),
    quick: require('@/assets/themes/contrast/tile-quick.webp'),
  },
  galaxy: {
    fromGame: require('@/assets/themes/galaxy/tile-from-game.webp'),
    quick: require('@/assets/themes/galaxy/tile-quick.webp'),
  },
  knight: {
    fromGame: require('@/assets/themes/knight/tile-from-game.webp'),
    quick: require('@/assets/themes/knight/tile-quick.webp'),
  },
  pixel: {
    fromGame: require('@/assets/themes/pixel/tile-from-game.webp'),
    quick: require('@/assets/themes/pixel/tile-quick.webp'),
  },
  rock: {
    fromGame: require('@/assets/themes/rock/tile-from-game.webp'),
    quick: require('@/assets/themes/rock/tile-quick.webp'),
  },
  toys: {
    fromGame: require('@/assets/themes/toys/tile-from-game.webp'),
    quick: require('@/assets/themes/toys/tile-quick.webp'),
  },
  vault: {
    fromGame: require('@/assets/themes/vault/tile-from-game.webp'),
    quick: require('@/assets/themes/vault/tile-quick.webp'),
  },
  wood: {
    fromGame: require('@/assets/themes/wood/tile-from-game.webp'),
    quick: require('@/assets/themes/wood/tile-quick.webp'),
  },
};
