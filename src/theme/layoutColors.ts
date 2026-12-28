import { AA_TEXT_CONTRAST, GRAPHIC_CONTRAST, blend, contrastRatio, isDark, legibleOn } from './color';
import type { LayoutColors, StageColors, ThemeSource } from './theme.types';

/** How much of the page's ink tints the home's buttons. */
const HOME_ACTION_TINT = 0.12;

/** The ends a start tile's fill is shaded toward: the colours of no theme, only the extremes of lightness. */
const TOWARD_LIGHT = '#FFFFFF';
const TOWARD_DARK = '#000000';
/** How far a start tile's fill moves away from its ink for the colour a skin draws with. */
const START_TILE_SHADE = 0.12;

/**
 * The colours of the pieces the home and the podium draw: the home's badge and buttons, which sit on
 * the page in every theme, and the places after the podium, which list on the stage's
 * panel. They are worked out here, so the components read them as tokens.
 */
export function layoutColors(c: ThemeSource['colors'], stage: StageColors): LayoutColors {
  const runningCard = c.runningCard ?? { bg: c.success, fg: legibleOn(c.success, c.onPrimary) };
  const runningBadge = c.runningLook?.badge ?? { bg: runningCard.fg, fg: runningCard.bg };
  // The accent and the primary are held on cards only: on the page they stand where they read, else the page's ink does.
  const actionInk = contrastRatio(c.accent, c.bg) >= AA_TEXT_CONTRAST ? c.accent : c.onBg;
  const pageAction = { ink: actionInk, ring: contrastRatio(c.primary, c.bg) >= GRAPHIC_CONTRAST ? c.primary : actionInk };
  return {
    // The card of the game in progress is the theme's pick, else the success colour with the ink that reads on it; its badge reverses the two,
    // and its label and second line take the card's ink, unless the theme colours them itself.
    runningCard,
    runningBadge,
    runningLabel: c.runningLook?.label ?? runningCard.fg,
    runningLine: c.runningLook?.line ?? runningCard.fg,
    // The replay card is a surface card: its badge is the running one where that stands out from the surface, else the running card's own pair.
    replayBadge: contrastRatio(runningBadge.bg, c.surface) >= GRAPHIC_CONTRAST ? runningBadge : runningCard,
    // The one colour a start-tile skin may draw with: the tile's fill shaded away from its title's ink.
    startTileShade: { fromGame: shadeAwayFrom(c.onHero, c.hero), quick: shadeAwayFrom(c.onPrimary, c.primary) },
    // Both tiles get an edge in the page's ink (held to 4.5:1 on the page) as soon as one fill is under 3:1 against it.
    startTileEdge: edgeWhereEitherBlends([c.hero, c.primary], c.bg, c.onBg),
    // A soft tint of the page's ink, which reads on any page, dark or light.
    homeAction: { bg: blend(c.bg, c.onBg, HOME_ACTION_TINT), icon: c.onBg, label: c.onBg },
    // The places after the podium list on the stage's panel.
    podiumRest: { bg: stage.panel, fg: c.onHero, muted: c.heroMuted, divider: stage.divider, rank: c.backdropText },
    pageAction,
  };
}

/** The page's ink where either of `fills` blends into `page`; nothing where both stand out, so the pair stays identical. */
function edgeWhereEitherBlends(fills: readonly string[], page: string, ink: string): string | undefined {
  return fills.some((fill) => contrastRatio(fill, page) < GRAPHIC_CONTRAST) ? ink : undefined;
}

/** `fill` moved away from `ink`, toward white under a dark ink and black under a light one, so `ink` reads at least as well over it. */
function shadeAwayFrom(ink: string, fill: string): string {
  return blend(fill, isDark(ink) ? TOWARD_LIGHT : TOWARD_DARK, START_TILE_SHADE);
}
