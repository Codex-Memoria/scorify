import type { ThemeSource } from '@/theme/theme.types';
import { base } from './base.theme';

/** Sweet-shop mood: icing-sugar pink pages under deep purple bands, candy pink buttons and yellow sprinkles. */
export const candy: ThemeSource = {
  ...base,
  id: 'candy',
  fonts: { ...base.fonts, display: 'Baloo2_800ExtraBold', displayBold: 'Baloo2_700Bold' },
  colors: {
    ...base.colors,
    // Classic's palette values, for the same white surface.
    medalOnSurface: { gold: '#9F6C16', silver: '#6D7883', bronze: '#A76743' },
    bg: '#FFF0F8',
    onBg: '#3C1F57',
    onBgMuted: '#6B4C86',
    surface: '#FFFFFF',
    surfaceAlt: '#FBE4F1',
    text: '#3C1F57',
    textMuted: '#6B4C86',
    border: '#F4D5E8',
    inputBorder: '#9A7CB3',
    placeholder: '#745A8E',
    // White fails AA on this pink: the ink is the page plum.
    primary: '#FF5FA2',
    onPrimary: '#3C1F57',
    primarySoft: '#FFDDEC',
    // Link purple: yellow cannot be read on white cards, so #FFC93C marks the winner and the strong chip.
    accent: '#7B3FA0',
    accentStrong: '#5C2B7C',
    hero: '#7B3FA0',
    onHero: '#FFFFFF',
    heroMuted: '#E7D6F4',
    heroSoft: 'rgba(255,255,255,0.14)',
    heroSegText: '#F1E6FA',
    // The pink primary blends into the purple header; the tab's yellow stands out.
    heroPrimary: { bg: '#FFD257', fg: '#3C1F57' },
    // A plum stage, darker than the header: the yellow highlight and the metals read on it.
    stage: { bg: '#4A2468', highlight: '#FFC93C', onHighlight: '#3C1F57' },
    // The yellow on the header purple stays just under AA, so the chip sits on the stage plum.
    strongChip: { bg: '#4A2468', fg: '#FFC93C' },
    backdrop: '#2D1544',
    backdropText: '#B99DD1',
    track: '#F6DDEC',
    success: '#46BE80',
    successText: '#1E7547',
    // The stage plum with the yellow highlight: a yellow card would be 1.4:1 on the page.
    runningCard: { bg: '#4A2468', fg: '#FFC93C' },
    warningBg: '#FFF1BF',
    warningText: '#5C4100',
    chipBg: '#FBE4F1',
    chipText: '#58386F',
    tabBar: '#7B3FA0',
    tabInactive: '#E7D6F4',
    // A paler yellow than the highlight: #FFC93C reaches only 4.47:1 on the tab bar.
    tabActive: '#FFD257',
    players: [
      { bg: '#4A6BDB', fg: '#FFFFFF' },
      { bg: '#7FD36B', fg: '#143012' },
      { bg: '#FF8A5B', fg: '#3A1708' },
      { bg: '#8247C0', fg: '#FFFFFF' },
      { bg: '#D63A62', fg: '#FFFFFF' },
      { bg: '#FFC93C', fg: '#3C1F57' },
      { bg: '#FF5FA2', fg: '#3C1F57' },
      { bg: '#4FC3C7', fg: '#14323A' },
      { bg: '#B5E05A', fg: '#27350A' },
      { bg: '#B7A4C9', fg: '#2A1440' },
    ],
    // The field border: a guest's dashed outline is all that draws its white badge on the card.
    guest: { ...base.colors.guest, border: '#9A7CB3' },
  },
  radius: { card: 18, button: 999, control: 12, pill: 999, sheet: 24 },
  shadow: {
    card: '0 2px 4px rgba(123,63,160,0.06), 0 6px 16px rgba(123,63,160,0.1)',
    raised: '0 8px 24px rgba(123,63,160,0.22)',
    button: '0 2px 0 rgba(60,31,87,0.22)',
  },
  // The accent is link purple, so the picker adds the yellow sprinkles that make the theme.
  preview: { swatches: ['#7B3FA0', '#FF5FA2', '#FFC93C', '#FFF0F8'] },
};
