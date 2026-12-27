/** Spacing for padding, margins and gaps: a 4 pt grid with a 2 pt hairline step (decision 0007). */
export interface SpaceScale {
  readonly xxs: number;
  readonly xs: number;
  readonly sm: number;
  readonly md: number;
  readonly lg: number;
  readonly xl: number;
  readonly xxl: number;
  readonly xxxl: number;
}

/** A step of the spacing scale, which layout primitives take instead of a number. */
export type SpaceToken = keyof SpaceScale;

/** Fixed dimensions of touch targets, controls, icons, avatars and pills (decision 0007). */
export interface SizeScale {
  /** The smallest touch target, 48 pt, which no theme may shrink. */
  readonly touch: number;
  /** Small steppers, number fields, chips and segment options. */
  readonly controlSm: number;
  /** Text fields, list rows and game badges. */
  readonly control: number;
  readonly iconSm: number;
  readonly iconMd: number;
  readonly iconLg: number;
  /** Trophies and emblems that illustrate a screen. */
  readonly iconXl: number;
  readonly avatarSm: number;
  /** The default avatar, in lists and score sheets. */
  readonly avatarMd: number;
  readonly avatarLg: number;
  /** The leader on the podium and the profile header. */
  readonly avatarXl: number;
  /** The winner on the end screen. */
  readonly avatarXxl: number;
  /** Tags and badges that grow with a 12 pt label: rule chips, the serving badge. */
  readonly pillSm: number;
  /** Tags on the dark bands: a new game's rules, why a game ended. */
  readonly pill: number;
}

/** A dimension of the size scale. */
export type SizeToken = keyof SizeScale;

/** Text sizes by role, in points (decision 0007), smallest first. */
export interface TypeScale {
  /** Tags, section labels and fine print. */
  readonly caption: number;
  /** Secondary lines under a row's main text. */
  readonly footnote: number;
  /** Most running text on cards and sheets. */
  readonly small: number;
  readonly body: number;
  /** Text that leads a card or a form. */
  readonly callout: number;
  readonly lead: number;
  /** Button labels, at the size iOS gives them. */
  readonly button: number;
  readonly title: number;
  readonly titleMedium: number;
  /** A total in the score sheet's grid, large enough to compare the players' figures at a glance. */
  readonly figure: number;
  readonly titleLarge: number;
  readonly headline: number;
  readonly heading: number;
  /** A screen's title on its header band. */
  readonly largeTitle: number;
  /** The few words a screen is about: a winner, a score being counted. */
  readonly display: number;
}

/** How thick icons draw their strokes, from fine detail to emphasis. */
export interface StrokeScale {
  /** Small marks and secondary icons. */
  readonly thin: number;
  /** Most icons. */
  readonly regular: number;
  /** Icons that carry an action or a state. */
  readonly bold: number;
  /** A check or a plus that must read at a glance. */
  readonly heavy: number;
}

/** How thick borders and outlines are, beyond the 1 pt hairline. */
export interface BorderScale {
  /** Outlines of buttons and steppers. */
  readonly regular: number;
  /** A chosen card or chip, a theme's thick outlines. */
  readonly thick: number;
  /** A selected swatch or an emphasised frame. */
  readonly heavy: number;
}

/** How much an element fades in a state, from 0 (gone) to 1 (as drawn). */
export interface OpacityScale {
  /** A row, a link or a small control while pressed. */
  readonly pressed: number;
  /** A card or a button while pressed: a large surface fades less. */
  readonly pressedSurface: number;
  /** A control that cannot be used now. */
  readonly disabled: number;
  /** Someone or something set aside: a player who sits out. */
  readonly faded: number;
}

/** A role of the type scale, which typography primitives take instead of a number. */
export type TypeRole = keyof TypeScale;

/**
 * A text size: a role of the type scale, or points outside it, named where they are set. Only lettering
 * drawn to a shape (a badge, a card, a podium step) and the giant scores of a match take points.
 */
export type TextSize = TypeRole | { readonly pt: number };

/** The spacing every theme starts from; the steps cover the paddings and gaps the screens draw. */
export const SPACE: Readonly<SpaceScale> = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };

/** The sizes every theme starts from; 48 pt is the minimum touch target of Android and of CONTRIBUTING. */
export const SIZE: Readonly<SizeScale> = {
  touch: 48,
  controlSm: 36,
  control: 48,
  iconSm: 14,
  iconMd: 18,
  iconLg: 22,
  iconXl: 32,
  avatarSm: 32,
  avatarMd: 36,
  avatarLg: 48,
  avatarXl: 72,
  avatarXxl: 96,
  pillSm: 24,
  pill: 28,
};

/** The text sizes every theme shares: the steps the screens use most, from 11 pt labels to 44 pt displays. */
export const TYPE: Readonly<TypeScale> = {
  caption: 11,
  footnote: 12,
  small: 13,
  body: 14,
  callout: 15,
  lead: 16,
  button: 17,
  title: 18,
  titleMedium: 20,
  figure: 21,
  titleLarge: 22,
  headline: 24,
  heading: 28,
  largeTitle: 34,
  display: 44,
};

/**
 * Line heights as a share of the text size: set solid for display titles, a touch over for large
 * titles, the titles' usual line, open for short titles that wrap, relaxed for reading text.
 */
export const LEADING = { tight: 1, snug: 1.06, normal: 1.12, open: 1.25, relaxed: 1.5 } as const;

/** Letter spacing as a share of the text size: large titles tighter, small bold labels wider, capitals widest. */
export const TRACKING = { tight: -0.02, wide: 0.03, caps: 0.1 } as const;

/** The state opacities every theme shares, so pressing and disabling look the same everywhere. */
export const OPACITY: Readonly<OpacityScale> = { pressed: 0.7, pressedSurface: 0.85, disabled: 0.45, faded: 0.45 };

/** The stroke widths every theme's icons draw with, in points. */
export const STROKE: Readonly<StrokeScale> = { thin: 1.5, regular: 2, bold: 2.4, heavy: 3 };

/** The border widths every theme shares above the 1 pt hairline, in points. */
export const BORDER: Readonly<BorderScale> = { regular: 1.5, thick: 2, heavy: 3 };

/**
 * How far a glyph or a number set in a control of fixed size (a −/+ button, a pin, a point) grows
 * with the phone's text size: enough to read better, never out of its box. Text that can wrap or
 * push its box taller is not capped.
 */
export const BOXED_TEXT_SCALE = 1.4;

/** The lettering of the logo keeps its drawn size whatever the phone's text size: it is a brand mark, not content text. */
export const BRAND_TEXT_SCALE = 1;
