import { resolveTheme } from './resolveTheme';
import type { PlayerColor, Theme, ThemeId } from './theme.types';
import { ancient as ancientSource } from './themes/ancient.theme';
import { candy as candySource } from './themes/candy.theme';
import { cards as cardsSource } from './themes/cards.theme';
import { classic as classicSource } from './themes/classic.theme';
import { contrast as contrastSource } from './themes/contrast.theme';
import { galaxy as galaxySource } from './themes/galaxy.theme';
import { knight as knightSource } from './themes/knight.theme';
import { pixel as pixelSource } from './themes/pixel.theme';
import { rock as rockSource } from './themes/rock.theme';
import { toys as toysSource } from './themes/toys.theme';
import { vault as vaultSource } from './themes/vault.theme';
import { wood as woodSource } from './themes/wood.theme';

/** The classic theme with its derived tokens, the default theme. */
export const classic = resolveTheme(classicSource);
/** The card-table theme with its derived tokens. */
export const cards = resolveTheme(cardsSource);

/**
 * Every theme by id, in the order of the Thèmes screen; a ThemeId without its theme does not compile.
 * CONTRIBUTING.md says how to add one.
 */
export const themes: Readonly<Record<ThemeId, Theme>> = {
  classic,
  cards,
  toys: resolveTheme(toysSource),
  candy: resolveTheme(candySource),
  rock: resolveTheme(rockSource),
  galaxy: resolveTheme(galaxySource),
  ancient: resolveTheme(ancientSource),
  pixel: resolveTheme(pixelSource),
  knight: resolveTheme(knightSource),
  vault: resolveTheme(vaultSource),
  wood: resolveTheme(woodSource),
  contrast: resolveTheme(contrastSource),
};
/** Every theme, in the order of the Thèmes screen. */
export const themeList: readonly Theme[] = Object.values(themes);
/** Themes made for accessibility, listed apart from the moods on the Thèmes screen. */
export const accessibleThemeIds: readonly ThemeId[] = ['contrast'];

/** A player's colours: a place in the theme's palette, wrapping round past its last colour. */
export function playerColor(theme: Theme, color: number): PlayerColor {
  const n = theme.colors.players.length;
  const swatch = theme.colors.players[((color % n) + n) % n];
  if (!swatch) throw new Error(`Theme ${theme.id} has no player colours`);
  return swatch;
}
