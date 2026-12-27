import type { Theme } from './theme.types';

/**
 * Fonts subset to Latin, punctuation and the symbols the app shows (scripts/subset-fonts.py),
 * about half the size of the full files. A `Scorify…` font is one whose licence reserves its name (decision 0047).
 * Theme fonts are typed by these keys (FontName).
 */
export const fontAssets = {
  Fraunces_700Bold: require('@/assets/fonts/subset/Fraunces_700Bold.ttf'),
  Fraunces_800ExtraBold: require('@/assets/fonts/subset/Fraunces_800ExtraBold.ttf'),
  DMSans_400Regular: require('@/assets/fonts/subset/DMSans_400Regular.ttf'),
  DMSans_500Medium: require('@/assets/fonts/subset/DMSans_500Medium.ttf'),
  DMSans_600SemiBold: require('@/assets/fonts/subset/DMSans_600SemiBold.ttf'),
  DMSans_700Bold: require('@/assets/fonts/subset/DMSans_700Bold.ttf'),
  DMSans_800ExtraBold: require('@/assets/fonts/subset/DMSans_800ExtraBold.ttf'),
  DMMono_400Regular: require('@/assets/fonts/subset/DMMono_400Regular.ttf'),
  DMMono_500Medium: require('@/assets/fonts/subset/DMMono_500Medium.ttf'),
  Baloo2_700Bold: require('@/assets/fonts/subset/Baloo2_700Bold.ttf'),
  Baloo2_800ExtraBold: require('@/assets/fonts/subset/Baloo2_800ExtraBold.ttf'),
  ScorifyHeadline_700Bold: require('@/assets/fonts/subset/ScorifyHeadline_700Bold.ttf'),
  ScorifyHeadline_900Black: require('@/assets/fonts/subset/ScorifyHeadline_900Black.ttf'),
  ScorifySpace_700Bold: require('@/assets/fonts/subset/ScorifySpace_700Bold.ttf'),
  ScorifySpace_900Black: require('@/assets/fonts/subset/ScorifySpace_900Black.ttf'),
  BebasNeue_400Regular: require('@/assets/fonts/subset/BebasNeue_400Regular.ttf'),
  Exo2_700Bold: require('@/assets/fonts/subset/Exo2_700Bold.ttf'),
  Exo2_800ExtraBold: require('@/assets/fonts/subset/Exo2_800ExtraBold.ttf'),
  PixelifySans_600SemiBold: require('@/assets/fonts/subset/PixelifySans_600SemiBold.ttf'),
  PixelifySans_700Bold: require('@/assets/fonts/subset/PixelifySans_700Bold.ttf'),
  Cinzel_700Bold: require('@/assets/fonts/subset/Cinzel_700Bold.ttf'),
  Cinzel_800ExtraBold: require('@/assets/fonts/subset/Cinzel_800ExtraBold.ttf'),
  Alegreya_700Bold: require('@/assets/fonts/subset/Alegreya_700Bold.ttf'),
  Alegreya_800ExtraBold: require('@/assets/fonts/subset/Alegreya_800ExtraBold.ttf'),
  ScorifyTerminal_400Regular: require('@/assets/fonts/subset/ScorifyTerminal_400Regular.ttf'),
  ScorifyCalligraphic_400Regular: require('@/assets/fonts/subset/ScorifyCalligraphic_400Regular.ttf'),
  ScorifyCalligraphic_700Bold: require('@/assets/fonts/subset/ScorifyCalligraphic_700Bold.ttf'),
  BricolageGrotesque_700Bold: require('@/assets/fonts/subset/BricolageGrotesque_700Bold.ttf'),
  BricolageGrotesque_800ExtraBold: require('@/assets/fonts/subset/BricolageGrotesque_800ExtraBold.ttf'),
  AtkinsonHyperlegible_400Regular: require('@/assets/fonts/subset/AtkinsonHyperlegible_400Regular.ttf'),
  AtkinsonHyperlegible_700Bold: require('@/assets/fonts/subset/AtkinsonHyperlegible_700Bold.ttf'),
  ScorifyMono_500Medium: require('@/assets/fonts/subset/ScorifyMono_500Medium.ttf'),
  ScorifyMono_700Bold: require('@/assets/fonts/subset/ScorifyMono_700Bold.ttf'),
};

/** A font the app bundles, the only kind a theme may name. */
export type FontName = keyof typeof fontAssets;

/** DM Sans for text and DM Mono for scores: the text faces most themes keep, under display faces of their own. */
export const dmSans: Omit<Theme['fonts'], 'display' | 'displayBold'> = {
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemi: 'DMSans_600SemiBold',
  bodyBold: 'DMSans_700Bold',
  bodyHeavy: 'DMSans_800ExtraBold',
  mono: 'DMMono_400Regular',
  monoBold: 'DMMono_500Medium',
};

/** Atkinson Hyperlegible for text and Scorify Mono (IBM Plex Mono) for scores, the classic theme's faces; Atkinson has two weights, so the middle ones share them. */
export const atkinson: Omit<Theme['fonts'], 'display' | 'displayBold'> = {
  body: 'AtkinsonHyperlegible_400Regular',
  bodyMedium: 'AtkinsonHyperlegible_400Regular',
  bodySemi: 'AtkinsonHyperlegible_700Bold',
  bodyBold: 'AtkinsonHyperlegible_700Bold',
  bodyHeavy: 'AtkinsonHyperlegible_700Bold',
  mono: 'ScorifyMono_500Medium',
  monoBold: 'ScorifyMono_700Bold',
};
