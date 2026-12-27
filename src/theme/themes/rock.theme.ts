import type { ThemeSource } from '@/theme/theme.types';
import { base } from './base.theme';

/** Linocut gig-poster mood: cream paper under a black header band, black ink and poster red. */
export const rock: ThemeSource = {
  ...base,
  id: 'rock',
  fonts: { ...base.fonts, display: 'BebasNeue_400Regular', displayBold: 'BebasNeue_400Regular' },
  colors: {
    ...base.colors,
    // Ancient's palette values: its cream surface is the nearest to this one; each still holds 4.5:1 here.
    medalOnSurface: { gold: '#986715', silver: '#67727D', bronze: '#9F613F' },
    bg: '#F3EBDD',
    onBg: '#1B1714',
    onBgMuted: '#5B5147',
    surface: '#FBF6EA',
    surfaceAlt: '#EDE3D0',
    text: '#1B1714',
    textMuted: '#5B5147',
    border: '#D8CCB5',
    inputBorder: '#857A6A',
    placeholder: '#70655A',
    primary: '#C8102E',
    onPrimary: '#FFFFFF',
    primarySoft: '#F4D9D2',
    // Poster red for links too, darkened to read on cream cards; the brighter red marks the winner on the black stage.
    accent: '#B30E29',
    accentStrong: '#8E0A20',
    hero: '#14110F',
    onHero: '#F3EBDD',
    heroMuted: '#BDB2A2',
    heroSoft: 'rgba(243,235,221,0.1)',
    heroSegText: '#E2D8C6',
    // The poster red is dim on the black header; the brighter red of the tab stands out.
    heroPrimary: { bg: '#FF5A66', fg: '#14110F' },
    stage: { highlight: '#FF5A66', onHighlight: '#14110F' },
    backdrop: '#0C0A09',
    backdropText: '#A0958A',
    track: '#E6DBC6',
    // The poster red darkened: it stays the delete colour while the primary keeps the theme's red.
    danger: '#A60F1F',
    success: '#2F6B3E',
    successText: '#2A6139',
    // The deep red of the strong accent, which stands out from the page where the poster gold would not (under 2:1).
    runningCard: { bg: '#8E0A20', fg: '#F3EBDD' },
    warningBg: '#F5E2B8',
    warningText: '#5C3B00',
    chipBg: '#EDE3D0',
    chipText: '#3A322B',
    tabBar: '#14110F',
    tabInactive: '#BDB2A2',
    tabActive: '#FF5A66',
    players: [
      { bg: '#2F5D8A', fg: '#FFFFFF' },
      { bg: '#3F7D5A', fg: '#FFFFFF' },
      { bg: '#E98B5B', fg: '#1B1714' },
      { bg: '#7A3F8E', fg: '#FFFFFF' },
      { bg: '#C8102E', fg: '#FFFFFF' },
      { bg: '#E0A526', fg: '#1B1714' },
      { bg: '#D98CA4', fg: '#1B1714' },
      { bg: '#5FA8A8', fg: '#1B1714' },
      { bg: '#A9B24A', fg: '#1B1714' },
      { bg: '#9C7A4B', fg: '#FFFFFF' },
    ],
    // The field border: a guest's dashed outline is all that draws its badge on the card.
    guest: { ...base.colors.guest, border: '#857A6A' },
  },
  radius: { card: 6, button: 6, control: 6, pill: 999, sheet: 10 },
  // Hard, offset ink like a print, with no soft glow.
  shadow: {
    card: '0 2px 0 rgba(27,23,20,0.16)',
    raised: '0 6px 0 rgba(27,23,20,0.2)',
    button: '0 3px 0 #7A0A1C',
  },
  // The accent is the primary's red, which the default swatches would show twice: the picker lists the black band, the red, the paper and a mid brown-grey.
  preview: { swatches: ['#14110F', '#C8102E', '#F3EBDD', '#5B5147'] },
};
