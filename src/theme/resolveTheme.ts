import { GRAPHIC_CONTRAST, blend, contrastRatio, isDark, legibleOn, withAlpha } from './color';
import { buttonLooks, cardShadow, nudgeRadius, segmentLooks } from './controls';
import { layoutColors } from './layoutColors';
import { BORDER, OPACITY, SIZE, SPACE, STROKE, TYPE } from './scale';
import type { StageColors, Theme, ThemeSource } from './theme.types';

/** How much of the winner's colour tints a strong chip on the header band. */
const HERO_STRONG_TINT = 0.16;
/** How much of the primary or selection colour tints a card behind text, lightly or for the player's own. */
const TINT = { light: 0.14, strong: 0.25 } as const;

/** Defaults for the derived colours; translucent white reads on any dark stage. */
const DEFAULTS = {
  stagePanel: 'rgba(255,255,255,0.06)',
  stageDivider: 'rgba(255,255,255,0.1)',
  // Beside the gold of the highlight: the ranking list's 18 dp bold place digit needs 4.5:1 on the stage
  // panel; the step edges and the 28 dp step digits need 3:1.
  stageSilver: '#C9D1D9',
  stageBronze: '#E0A573',
  onDanger: '#FFFFFF',
  scrim: 'rgba(0,0,0,0.5)',
  switchKnob: '#FFFDF8',
  // The usual loot colours of video games, light enough for any dark stage.
  rarity: { common: '#C9CED6', rare: '#5AA9FF', epic: '#C084FC', legendary: '#FFB938' },
  // The same hues darkened for light cards: at least 7:1 on the darkest of them, the cream of the cards theme.
  rarityOnLight: { common: '#494F5B', rare: '#004BA4', epic: '#6D24B4', legendary: '#7B3F00' },
  // Night blue and cream singles, red and teal rings for a real board's black,
  // cream, red and green. Text stands at 4.5:1 on each; a ring at 3:1 against the singles and the
  // surround, whose colour also edges every band, red and teal being of one lightness.
  dartboard: {
    surround: '#0B1A27',
    dark: { bg: '#13283A', fg: '#FFFFFF' },
    light: { bg: '#F2E9D8', fg: '#13283A' },
    red: { bg: '#C8492F', fg: '#FFFFFF' },
    green: { bg: '#1A7C7A', fg: '#FFFFFF' },
  },
};

/** A theme file with its derived colours worked out from its own colours and overrides. */
export function resolveTheme(source: ThemeSource): Theme {
  const colors = deriveColors(source.colors);
  return {
    ...source,
    colors,
    radius: {
      ...source.radius,
      controlLarge: nudgeRadius(source.radius.control, 2),
      controlSmall: nudgeRadius(source.radius.control, -4),
      cardLarge: nudgeRadius(source.radius.card, 2),
      cardInner: nudgeRadius(source.radius.card, -2),
    },
    space: SPACE,
    type: TYPE,
    opacity: OPACITY,
    stroke: STROKE,
    border: BORDER,
    size: SIZE,
    shadow: { ...source.shadow, card: cardShadow(source) },
    button: buttonLooks(source, colors),
    segment: segmentLooks(source, colors),
    preview: { swatches: source.preview?.swatches ?? defaultSwatches(colors) },
  };
}

/** The colours of a theme file with the derived ones added, and the file's own overrides kept. */
function deriveColors(c: ThemeSource['colors']): Theme['colors'] {
  const stage = stageColors(c);
  // A selection takes the header colour, or the primary colour where the header melts into the cards
  // (WCAG 1.4.11 asks 3:1 for a chosen control).
  const byHeader = contrastRatio(c.hero, c.surface) >= GRAPHIC_CONTRAST;
  const selected = c.selected ?? (byHeader ? { bg: c.hero, fg: c.onHero } : { bg: c.primary, fg: c.onPrimary });
  const strongChip = { bg: c.hero, fg: stage.highlight, ...c.strongChip };
  const heroStrongBg = blend(c.hero, stage.highlight, HERO_STRONG_TINT);
  // A light tint of the success and danger colours on the card, with the usual text on top.
  const tint = (color: string) => ({ bg: blend(c.surface, color, 0.16), border: color, fg: c.text });
  return {
    scrim: DEFAULTS.scrim,
    switchKnob: DEFAULTS.switchKnob,
    ...c,
    stage,
    strongChip,
    heroStrongChip: { bg: heroStrongBg, fg: legibleOn(heroStrongBg, stage.highlight) },
    gain: tint(c.success),
    loss: tint(c.danger),
    selected,
    heroPrimary: c.heroPrimary ?? { bg: c.primary, fg: c.onPrimary },
    primaryTint: blend(c.surface, c.primary, TINT.light),
    primaryTintStrong: blend(c.surface, c.primary, TINT.strong),
    selectedTint: blend(c.surface, selected.bg, TINT.light),
    // A theme's text colours stand where they read; elsewhere white or black takes over (WCAG AA).
    onDanger: legibleOn(c.danger, c.onDanger ?? DEFAULTS.onDanger),
    players: c.players.map((p) => ({ bg: p.bg, fg: legibleOn(p.bg, p.fg) })),
    dartboard: DEFAULTS.dartboard,
    rarity: { ...DEFAULTS.rarity, ...c.rarity },
    rarityOnSurface: isDark(c.surface) ? { ...DEFAULTS.rarity, ...c.rarity } : DEFAULTS.rarityOnLight,
    outline: c.cardBorder ?? withAlpha(c.text, 0.35),
    outlineSoft: c.cardBorder ?? withAlpha(c.text, 0.25),
    ...layoutColors(c, stage),
  };
}

/** The dark stage behind celebrations: the header's colours, the theme's overrides on top. */
function stageColors(c: ThemeSource['colors']): StageColors {
  return {
    bg: c.hero,
    text: c.onHero,
    muted: c.heroMuted,
    panel: DEFAULTS.stagePanel,
    highlight: c.primary,
    onHighlight: c.onPrimary,
    divider: DEFAULTS.stageDivider,
    silver: DEFAULTS.stageSilver,
    bronze: DEFAULTS.stageBronze,
    ...c.stage,
  };
}

/** The colours that say the most about a theme: its header, primary, accent and page, as the picker shows them. */
function defaultSwatches(c: Theme['colors']): readonly string[] {
  return [c.hero, c.primary, c.accent, c.bg];
}
