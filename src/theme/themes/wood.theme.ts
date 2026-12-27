import type { ThemeSource } from '@/theme/theme.types';
import { base } from './base.theme';

/** Oak game-table mood: wood grain and knots, cream cards laid on top, warm copper accents. */
export const wood: ThemeSource = {
  ...base,
  id: 'wood',
  dark: true,
  fonts: { ...base.fonts, display: 'Alegreya_800ExtraBold', displayBold: 'Alegreya_700Bold' },
  colors: {
    ...base.colors,
    medalOnSurface: { gold: '#966614', silver: '#67717C', bronze: '#9D613F' },
    // Darker than the base red, to stay readable on this theme's warm cards.
    danger: '#980015',
    bg: '#6B4428',
    onBg: '#F7EAD5',
    onBgMuted: '#E0C7A2',
    surface: '#FBF3E4',
    surfaceAlt: '#F1E4CC',
    text: '#2D1D10',
    textMuted: '#5C452D',
    border: '#E8D8BE',
    inputBorder: '#9F8869',
    placeholder: '#634E34',
    primary: '#D9822B',
    onPrimary: '#040100',
    primarySoft: '#F8E1C4',
    accent: '#803012',
    accentStrong: '#6E2D16',
    hero: '#3E2616',
    // A shaded panel: the default light one lowers the stage text under 4.5:1 on this mid-tone stage.
    // A light copper, brighter than the primary, which stays the fill of buttons.
    stage: { panel: 'rgba(0,0,0,0.15)', highlight: '#E8AC7A', onHighlight: '#040100' },
    rarity: { rare: '#71B5FF', epic: '#CB9CFE' },
    onHero: '#F6E7CF',
    heroMuted: '#D9BF9A',
    heroSoft: 'rgba(246,231,207,0.1)',
    heroSegText: '#EBD8BA',
    backdrop: '#2E1C10',
    backdropText: '#C1AE97',
    track: '#E8D8BE',
    success: '#3E7B4F',
    successText: '#1E5331',
    // The pale gold of the player colours: the success green melts into the table.
    runningCard: { bg: '#E8C15A', fg: '#1F140A' },
    warningBg: '#F8E1C4',
    warningText: '#5A2F0C',
    chipBg: '#F1E4CC',
    chipText: '#4A3422',
    tabBar: '#2E1C10',
    tabInactive: '#D9BF9A',
    tabActive: '#E8A15A',
    players: [
      { bg: '#2E6FA8', fg: '#FFFFFF' },
      { bg: '#3E8E5A', fg: '#FFFFFF' },
      { bg: '#D9822B', fg: '#1F140A' },
      { bg: '#6D4C8E', fg: '#FFFFFF' },
      { bg: '#B8352E', fg: '#FFFFFF' },
      { bg: '#E8C15A', fg: '#1F140A' },
      { bg: '#C45C8A', fg: '#FFFFFF' },
      { bg: '#3E9E9E', fg: '#FFFFFF' },
      { bg: '#8A9A3A', fg: '#FFFFFF' },
      { bg: '#9A6B45', fg: '#FFFFFF' },
    ],
    // A dark fill with a light dashed edge: no edge holds 3:1 against both a white fill and the table.
    // The amber of the palette: the dark badge melts into the brown page, so its dashes alone edge it there.
    guest: { bg: '#2E1C10', fg: '#F6E7CF', border: '#E8C15A' },
  },
  shadow: {
    card: '0 2px 0 rgba(0,0,0,0.25), 0 8px 18px rgba(30,15,5,0.35)',
    raised: '0 10px 24px rgba(30,15,5,0.45)',
    button: '0 3px 0 rgba(30,15,5,0.55)',
  },
  effects: { woodGrain: true },
};
