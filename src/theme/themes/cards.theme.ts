import type { ThemeSource } from '@/theme/theme.types';
import { dmSans } from '@/theme/fonts';

/** Card-table mood: green felt, red and black, with titles in Scorify Headline (Playfair Display). */
export const cards: ThemeSource = {
  id: 'cards',
  // The felt, the card red, the ink and the ivory: the header, accent and page are one green.
  preview: { swatches: ['#1D5A3C', '#980400', '#1A1A1A', '#F8F1E0'] },
  dark: true,
  colors: {
    bg: '#1D5A3C',
    onBg: '#F8F1E0',
    onBgMuted: '#CFE3D4',
    surface: '#F8F1E0',
    cardBorder: null,
    surfaceAlt: '#EFE5CD',
    text: '#1A1A1A',
    textMuted: '#524839',
    border: '#E6DCC4',
    inputBorder: '#928A75',
    placeholder: '#57503E',
    // Deliberately the card red, like danger: the theme's identity. Links and selections use the felt green instead;
    // primarySoft stays neutral so that a soft banner does not read as an alert.
    primary: '#980400',
    onPrimary: '#FFFFFF',
    primaryRelief: null,
    primarySoft: '#E2E9E5',
    // Links and secondary actions in felt green, so red keeps meaning danger.
    accent: '#165437',
    accentStrong: '#133D28',
    hero: '#1D5A3C',
    onHero: '#F8F1E0',
    heroMuted: '#CFE3D4',
    heroSoft: 'rgba(0,0,0,0.22)',
    heroSegText: '#CFE3D4',
    // The red primary blends into the felt header; the gold stands out.
    heroPrimary: { bg: '#F3C969', fg: '#1A1A1A' },
    backdrop: '#123D28',
    backdropText: '#B2CCBB',
    track: '#E6DCC4',
    danger: '#980400',
    warningBg: '#FBF0D0',
    warningText: '#684B00',
    success: '#1F7A4A',
    successText: '#005528',
    // The gold of the stage highlight: the success green melts into the felt.
    runningCard: { bg: '#F3C969', fg: '#1A1A1A' },
    chipBg: '#EFE5CD',
    chipText: '#4A4234',
    tabBar: '#123D28',
    tabInactive: '#B2CCBB',
    tabActive: '#F3C969',
    players: [
      { bg: '#2E6FA8', fg: '#FFFFFF' },
      { bg: '#2E8B57', fg: '#FFFFFF' },
      { bg: '#8B5A2B', fg: '#FFFFFF' },
      { bg: '#7A4E9C', fg: '#FFFFFF' },
      { bg: '#C0392B', fg: '#FFFFFF' },
      { bg: '#F3C969', fg: '#1A1A1A' },
      { bg: '#E87DA8', fg: '#1A1A1A' },
      { bg: '#6FC3C7', fg: '#1A1A1A' },
      { bg: '#D9822B', fg: '#1A1A1A' },
      { bg: '#1A1A1A', fg: '#F8F1E0' },
    ],
    // Gold on the felt, as on a trophy; red would read as a losing score.
    // A shaded panel: the default light one lowers the stage text under 4.5:1 on this mid-tone stage.
    stage: { highlight: '#F3C969', onHighlight: '#1A1A1A', panel: 'rgba(0,0,0,0.15)', bronze: '#F6B590' },
    medalOnSurface: { gold: '#946514', silver: '#656F7B', bronze: '#9C5F3E' },
    rarity: { common: '#D7DBE1', rare: '#BFDEFF', epic: '#E7D3FF', legendary: '#FFD491' },
    // Selections in felt green, as links are.
    selected: { bg: '#1D5A3C', fg: '#F8F1E0' },
    // The dark green of the bar: no edge holds 3:1 against both a cream fill and the felt.
    // The gold of the palette: the dark badge melts into the felt, so its dashes alone edge it on the page.
    guest: { bg: '#123D28', fg: '#F8F1E0', border: '#F3C969' },
  },
  fonts: {
    display: 'ScorifyHeadline_900Black',
    displayBold: 'ScorifyHeadline_700Bold',
    ...dmSans,
  },
  radius: { card: 14, button: 999, control: 8, pill: 999, sheet: 20 },
  shadow: {
    card: '0 2px 0 rgba(0,0,0,0.25), 0 10px 24px rgba(0,0,0,0.25)',
    raised: '0 10px 24px rgba(0,0,0,0.3)',
    button: '0 3px 0 rgba(0,0,0,0.35)',
  },
};
