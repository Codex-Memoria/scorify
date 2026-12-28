import { Image } from 'react-native';
import type { ThemeId } from '@/theme/theme.types';
import { themes } from '@/theme/themes';
import type { SymbolPalette } from './symbolGeometry';
import { BRAND_PALETTE, SCORIFY_SYMBOL_ASPECT } from './symbolGeometry';

/** A picture of one subject, cropped to its drawing on a transparent ground: the asset `require` gives. */
interface PictureEmblem {
  readonly kind: 'picture';
  readonly image: number;
}

/** The Scorify symbol in the theme's colours, which the « i » of the name shares. */
interface SymbolEmblem {
  readonly kind: 'symbol';
  readonly palette: SymbolPalette;
}

/** What a theme draws before the app's name, and alone in the theme picker. */
export type ThemeEmblem = PictureEmblem | SymbolEmblem;

const { colors: contrast } = themes.contrast;

/** Black outlines and suits, white side cards, a yellow middle card and crown, black on the yellow. */
const CONTRAST_PALETTE: SymbolPalette = {
  navy: contrast.bg,
  offWhite: contrast.onBg,
  teal: contrast.primary,
  gold: contrast.primary,
  white: contrast.onPrimary,
};

/** Each theme's emblem. Every `require` stays a literal path so Metro bundles the file. */
export const THEME_EMBLEMS: Readonly<Record<ThemeId, ThemeEmblem>> = {
  ancient: { kind: 'picture', image: require('@/assets/themes/ancient/logo.webp') },
  candy: { kind: 'picture', image: require('@/assets/themes/candy/logo.webp') },
  cards: { kind: 'picture', image: require('@/assets/themes/cards/logo.webp') },
  classic: { kind: 'symbol', palette: BRAND_PALETTE },
  contrast: { kind: 'symbol', palette: CONTRAST_PALETTE },
  galaxy: { kind: 'picture', image: require('@/assets/themes/galaxy/logo.webp') },
  knight: { kind: 'picture', image: require('@/assets/themes/knight/logo.webp') },
  pixel: { kind: 'picture', image: require('@/assets/themes/pixel/logo.webp') },
  rock: { kind: 'picture', image: require('@/assets/themes/rock/logo.webp') },
  toys: { kind: 'picture', image: require('@/assets/themes/toys/logo.webp') },
  vault: { kind: 'picture', image: require('@/assets/themes/vault/logo.webp') },
  wood: { kind: 'picture', image: require('@/assets/themes/wood/logo.webp') },
};

/**
 * An emblem's width over its height.
 * @throws Error when its picture has no size to take proportions from.
 */
export function emblemAspect(emblem: ThemeEmblem): number {
  if (emblem.kind === 'symbol') return SCORIFY_SYMBOL_ASPECT;

  const { width = 0, height = 0 } = Image.resolveAssetSource(emblem.image) ?? {};
  if (!(width > 0 && height > 0)) throw new Error(`A theme's emblem needs a size to take its proportions from, got ${width} by ${height}.`);

  return width / height;
}
