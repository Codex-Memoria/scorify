import type { FontName } from './fonts';
import type { BorderScale, OpacityScale, SizeScale, SpaceScale, StrokeScale, TypeRole, TypeScale } from './scale';

/** Every theme's id, the value saved as the theme preference. */
export type ThemeId = 'classic' | 'cards' | 'toys' | 'candy' | 'rock' | 'galaxy' | 'ancient' | 'pixel' | 'knight' | 'vault' | 'wood' | 'contrast';

/**
 * The dark stage behind celebrations: the podium view of a game and the end screen. Derived from
 * the header colours unless a theme says otherwise (resolveTheme.ts).
 */
export interface StageColors {
  readonly bg: string;
  readonly text: string;
  readonly muted: string;
  /** Panels on the stage (key figures, other players). */
  readonly panel: string;
  /** Emphasis on dark bands: the winner (trophy, crown, score), the round number, the end reason. */
  readonly highlight: string;
  /** Text drawn on the highlight colour (the winner's podium step). */
  readonly onHighlight: string;
  /** The second and third places' metals on the live podium, the winner's being the highlight. */
  readonly silver: string;
  readonly bronze: string;
  /** Lines between rows on the stage. */
  readonly divider: string;
}

/** A dartboard's colours, the same in every theme as on a real board. */
export interface DartboardColors {
  /** Behind the board, where its numbers are written. */
  readonly surround: string;
  /** The singles of 20 and every other sector, with the text drawn on them. */
  readonly dark: PlayerColor;
  /** The singles of 1 and every other sector. */
  readonly light: PlayerColor;
  /** The doubles and trebles of the dark sectors, and the bullseye. */
  readonly red: PlayerColor;
  /** The doubles and trebles of the light sectors, and the outer bull. */
  readonly green: PlayerColor;
}

/** One colour per rarity of the end-of-game titles. */
export interface RarityColors {
  readonly common: string;
  readonly rare: string;
  readonly epic: string;
  readonly legendary: string;
}

/** The podium's three metals, from the first place to the third. */
export interface MedalColors {
  readonly gold: string;
  readonly silver: string;
  readonly bronze: string;
}

/** A background and the colour drawn on it: a player's avatar, a chip, a chosen option. */
export interface PlayerColor {
  readonly bg: string;
  readonly fg: string;
}

/** The kinds of button: the main action, `danger` for one that destroys data, the secondary ones, and `ghostOnDark` for buttons on the dark stage. */
export type ButtonVariant = 'primary' | 'danger' | 'secondary' | 'ghostOnDark';

/** How one kind of button is drawn. */
export interface ButtonLook {
  readonly bg: string;
  readonly fg: string;
  readonly font: FontName;
  readonly fontSize: TypeRole;
  /** 1.5 pt outline, or null for none. */
  readonly border: string | null;
  readonly shadow: string | undefined;
  /** How far the first layer of the shadow hangs below the button's box, 0 without one: the relief that shows under it. */
  readonly relief: number;
  /** How far the button sinks onto its shadow when pressed. */
  readonly pressDepth: number;
}

/** How the theme picker shows a theme: the colours that say the most about it. */
export interface ThemePreviewLook {
  readonly swatches: readonly string[];
}

/** A segmented control on one background: its track, its options and the chosen one. */
export interface SegmentLook {
  readonly track: string;
  readonly radius: number;
  readonly padding: number;
  readonly itemRadius: number;
  readonly fontSize: TypeRole;
  /** Labels of the options not chosen. */
  readonly text: string;
  readonly on: PlayerColor & { readonly shadow: string | undefined };
}

/** A theme as screens read it: its file's tokens and the derived ones that `resolveTheme` works out. */
export interface Theme {
  readonly id: ThemeId;
  readonly dark: boolean;
  readonly colors: {
    readonly bg: string;
    /** Text drawn directly on bg (section labels, captions outside cards). */
    readonly onBg: string;
    readonly onBgMuted: string;
    readonly surface: string;
    /** Outline around cards when shadows are not enough (high contrast), or null. */
    readonly cardBorder: string | null;
    readonly surfaceAlt: string;
    readonly text: string;
    readonly textMuted: string;
    readonly border: string;
    readonly inputBorder: string;
    readonly placeholder: string;
    readonly primary: string;
    readonly onPrimary: string;
    /** Solid shadow under primary buttons ("relief"), or null for none. */
    readonly primaryRelief: string | null;
    readonly primarySoft: string;
    readonly accent: string;
    readonly accentStrong: string;
    readonly hero: string;
    readonly onHero: string;
    readonly heroMuted: string;
    readonly heroSoft: string;
    readonly heroSegText: string;
    /** The primary as drawn on the header (the chosen segment, the header action, primary text): the primary pair, unless the theme sets its own where the primary blends into the header. */
    readonly heroPrimary: PlayerColor;
    /** Background behind bottom sheets. */
    readonly backdrop: string;
    readonly backdropText: string;
    readonly track: string;
    readonly danger: string;
    readonly warningBg: string;
    readonly warningText: string;
    readonly success: string;
    readonly successText: string;
    readonly chipBg: string;
    readonly chipText: string;
    readonly tabBar: string;
    readonly tabInactive: string;
    readonly tabActive: string;
    readonly players: readonly PlayerColor[];
    readonly guest: PlayerColor & { readonly border: string };
    readonly stage: StageColors;
    /** The podium's metals drawn on a card, darkened from the stage's to 4.5:1 against the surface (the theme's palette). */
    readonly medalOnSurface: MedalColors;
    /** Emphasised chip, such as the win condition in a game's guide. */
    readonly strongChip: PlayerColor;
    /** Emphasised chip on the header band and the stage: tinted by the winner's colour, in it while it reads. */
    readonly heroStrongChip: PlayerColor;
    /** A selected option: switch turned on, chosen chip or filter. Never the danger colour. */
    readonly selected: PlayerColor;
    /** The card tinted by the primary colour: a row or an option singled out, text drawn on it. */
    readonly primaryTint: string;
    /** A stronger primary tint, for what is the player's own among tinted cells. */
    readonly primaryTintStrong: string;
    /** The card tinted by the selection colour: the frame of a state, not a choice (where one is), text drawn on it. */
    readonly selectedTint: string;
    /** Buttons that add points (green) and take them away (red), the same meaning in every theme. */
    readonly gain: { readonly bg: string; readonly border: string; readonly fg: string };
    readonly loss: { readonly bg: string; readonly border: string; readonly fg: string };
    /** Text on danger buttons (Supprimer). */
    readonly onDanger: string;
    /** Dims the screen behind dialogs and pop-ups. */
    readonly scrim: string;
    /** The round knob of a switch. */
    readonly switchKnob: string;
    /** Outline of secondary buttons: the card border, or the text colour at 35 %. */
    readonly outline: string;
    /** Lighter outline of small controls such as steppers: the card border, or the text at 25 %. */
    readonly outlineSoft: string;
    /** The card of the game in progress on the home: its fill and the ink that reads on it. */
    readonly runningCard: LayoutColors['runningCard'];
    /** The round badge on that card, its two colours reversed unless the theme sets them. */
    readonly runningBadge: LayoutColors['runningBadge'];
    /** The word « En cours » on that card: the card's ink unless the theme sets another. */
    readonly runningLabel: LayoutColors['runningLabel'];
    /** The line under the game's name on that card: the card's ink unless the theme sets another. */
    readonly runningLine: LayoutColors['runningLine'];
    /** The round badge of the replay card: the running badge where it stands out from a card, else the running card's own pair. */
    readonly replayBadge: LayoutColors['replayBadge'];
    /** What a skin on each home start tile draws with: the tile's fill shaded away from its title's ink. */
    readonly startTileShade: LayoutColors['startTileShade'];
    /** The edge of both home start tiles, set when either fill blends into the page. */
    readonly startTileEdge: LayoutColors['startTileEdge'];
    /** The themes and settings buttons of the home. */
    readonly homeAction: LayoutColors['homeAction'];
    /** The places listed after the podium. */
    readonly podiumRest: LayoutColors['podiumRest'];
    /** An action drawn straight on the page, such as « Ajouter » among a new game's players. */
    readonly pageAction: LayoutColors['pageAction'];
    /** The dartboard the darts sheet draws. */
    readonly dartboard: DartboardColors;
    /** End-of-game titles by rarity, read on the dark stage. */
    readonly rarity: RarityColors;
    /** The same rarities read on cards (profile showcase and history). */
    readonly rarityOnSurface: RarityColors;
  };
  /** Most themes change only the two display faces and keep `dmSans` (fonts.ts) for text and scores, which must stay readable. */
  readonly fonts: {
    readonly display: FontName;
    readonly displayBold: FontName;
    readonly body: FontName;
    readonly bodyMedium: FontName;
    readonly bodySemi: FontName;
    readonly bodyBold: FontName;
    readonly bodyHeavy: FontName;
    readonly mono: FontName;
    readonly monoBold: FontName;
  };
  readonly radius: {
    readonly card: number;
    readonly button: number;
    readonly control: number;
    /** Derived: 2 pt rounder than `control`, for 48 pt steppers and segments on the dark header. */
    readonly controlLarge: number;
    /** Derived: 4 pt squarer than `control`, for small tiles and strips drawn inside a card. */
    readonly controlSmall: number;
    /** Derived: 2 pt rounder than `card`, for the start tiles, the game in progress and the theme cards. */
    readonly cardLarge: number;
    /** Derived: 2 pt squarer than `card`, for a block set inside a card's frame. */
    readonly cardInner: number;
    readonly pill: number;
    readonly sheet: number;
  };
  /** The shared spacing scale, the same in every theme. */
  readonly space: SpaceScale;
  /** The shared size scale, the same in every theme. */
  readonly size: SizeScale;
  /** Derived: the shared type scale. */
  readonly type: TypeScale;
  /** Derived: the shared state opacities. */
  readonly opacity: OpacityScale;
  /** Derived: the shared icon stroke widths. */
  readonly stroke: StrokeScale;
  /** Derived: the shared border widths. */
  readonly border: BorderScale;
  readonly shadow: {
    /** Soft, spread shadow for panels, with the neon glow of themes that have one; none if undefined. */
    readonly card: string | undefined;
    readonly raised: string;
    /** Short hard shadow under buttons so they read as pressable, distinct from panels. */
    readonly button: string;
  };
  /** Derived from the theme's own tokens (see resolveTheme). */
  readonly button: { readonly height: number } & Record<ButtonVariant, ButtonLook>;
  /** Derived: segmented controls on cards and pages (`surface`) and on the dark header (`hero`). */
  readonly segment: { readonly surface: SegmentLook; readonly hero: SegmentLook };
  /** Derived, or the theme's own: how the theme picker shows it. */
  readonly preview: ThemePreviewLook;

  /** Optional decorations layered on the base layout. */
  readonly effects?: {
    /** Neon glow colour around cards and primary buttons. */
    readonly neon?: string;
    /** Stars in dark header bands and dark screens. */
    readonly starfield?: boolean;
    /** Twinkling on part of the stars (needs starfield). */
    readonly twinkle?: boolean;
    /** Wood grain and knots over dark bands and page backgrounds. */
    readonly woodGrain?: boolean;
    /** Terminal screen: blinking cursor after the home title and glowing progress bars. */
    readonly terminal?: boolean;
  };
}

/** The colours of the home's and the podium's pieces (layoutColors.ts). */
export interface LayoutColors {
  readonly runningCard: PlayerColor;
  readonly runningBadge: PlayerColor;
  readonly runningLabel: string;
  readonly runningLine: string;
  readonly replayBadge: PlayerColor;
  readonly startTileShade: { readonly fromGame: string; readonly quick: string };
  /** The edge of both start tiles, set only when either fill is under 3:1 against the page. */
  readonly startTileEdge: string | undefined;
  /** A fill, the icon's colour, and the colour of a word beside it, which must read as text. */
  readonly homeAction: { readonly bg: string; readonly icon: string; readonly label: string };
  readonly podiumRest: { readonly bg: string; readonly fg: string; readonly muted: string; readonly divider: string; readonly rank: string };
  /** The colour of an action's word and icon, which must read as text, and of the ring around it. */
  readonly pageAction: { readonly ink: string; readonly ring: string };
}

/** Colours worked out from a theme's own colours rather than written in its file. */
type DerivedColor =
  | 'runningCard'
  | 'runningBadge'
  | 'runningLabel'
  | 'runningLine'
  | 'replayBadge'
  | 'startTileShade'
  | 'startTileEdge'
  | 'homeAction'
  | 'podiumRest'
  | 'pageAction'
  | 'stage'
  | 'strongChip'
  | 'heroStrongChip'
  | 'onDanger'
  | 'scrim'
  | 'switchKnob'
  | 'gain'
  | 'loss'
  | 'selected'
  | 'heroPrimary'
  | 'primaryTint'
  | 'primaryTintStrong'
  | 'selectedTint'
  | 'dartboard'
  | 'rarity'
  | 'rarityOnSurface'
  | 'outline'
  | 'outlineSoft';

/**
 * What a theme file declares: everything but what resolveTheme derives (colours, scales, control
 * looks), some of which it may override.
 * Theme files spread each other, so derived values are worked out once, from each theme's own
 * colours, rather than written in the file and inherited by mistake.
 */
export type ThemeSource = Omit<
  Theme,
  'colors' | 'radius' | 'space' | 'size' | 'type' | 'opacity' | 'stroke' | 'border' | 'shadow' | 'button' | 'segment' | 'preview'
> & {
  /** Swatches of its own, where the default ones (header, primary, accent, page) say too little about the theme. */
  readonly preview?: ThemePreviewLook;
  readonly radius: Omit<Theme['radius'], 'controlLarge' | 'controlSmall' | 'cardLarge' | 'cardInner'>;
  /** `card` left out for no panel shadow. */
  readonly shadow: Omit<Theme['shadow'], 'card'> & { card?: string };
  readonly colors: Omit<Theme['colors'], DerivedColor> &
    Partial<Pick<Theme['colors'], 'onDanger' | 'scrim' | 'switchKnob'>> & {
      readonly stage?: Partial<Omit<StageColors, 'muted' | 'divider'>>;
      readonly strongChip?: Partial<PlayerColor>;
      readonly selected?: PlayerColor;
      readonly heroPrimary?: PlayerColor;
      /** The card of the game in progress, a third colour of the palette beside the two start tiles; the success colour where left out. */
      readonly runningCard?: PlayerColor;
      /** The pieces of that card the theme colours apart from the card's ink: its label, the line under the name, and its round badge. */
      readonly runningLook?: { readonly label: string; readonly line: string; readonly badge: PlayerColor };
      readonly rarity?: Partial<RarityColors>;
    };
};
