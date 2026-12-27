import type { ThemeSource } from '@/theme/theme.types';
import { base } from './base.theme';

/**
 * Heroic adventure mood: forest-green bands over pale temple stone, royal blue and silver like a
 * knight's shield, with gold and red touches. Titles and the logo in Scorify Calligraphic (Almendra).
 */
export const knight: ThemeSource = {
  ...base,
  id: 'knight',
  dark: false,
  fonts: { ...base.fonts, display: 'ScorifyCalligraphic_700Bold', displayBold: 'ScorifyCalligraphic_400Regular' },
  colors: {
    ...base.colors,
    medalOnSurface: { gold: '#9B6915', silver: '#6A7480', bronze: '#A36441' },
    bg: '#E9E6DC',
    onBg: '#1F3326',
    onBgMuted: '#414D43',
    surface: '#FBFAF5',
    cardBorder: null,
    surfaceAlt: '#EFECE2',
    text: '#1C2A21',
    textMuted: '#445046',
    border: '#DAD6C8',
    inputBorder: '#8B9284',
    placeholder: '#494F44',
    primary: '#E2B84A',
    onPrimary: '#1C2A21',
    primaryRelief: '#9C7A22',
    primarySoft: '#F6EBC9',
    accent: '#23479C',
    accentStrong: '#16306E',
    hero: '#1E4D2E',
    // A shaded panel: the default light one lowers the stage text under 4.5:1 on this mid-tone stage.
    // The gold of the active tab, brighter than the primary, which stays a fill.
    stage: { panel: 'rgba(0,0,0,0.15)', highlight: '#FFD86C', bronze: '#F39E6D' },
    rarity: { rare: '#68B8FF', epic: '#D69AFF', legendary: '#FFC142' },
    onHero: '#F7F4EA',
    heroMuted: '#C9E3CF',
    heroSoft: 'rgba(247,244,234,0.12)',
    heroSegText: '#FDFEFD',
    backdrop: '#132A1B',
    backdropText: '#B8D2BE',
    track: '#DAD6C8',
    danger: '#A61E1A',
    success: '#2F8A45',
    successText: '#1D6130',
    // The heraldic blue of the accent, beside the green header and the gold primary.
    runningCard: { bg: '#23479C', fg: '#F7F4EA' },
    warningBg: '#F6EBC9',
    warningText: '#5C4410',
    chipBg: '#EFECE2',
    chipText: '#1C2A21',
    tabBar: '#1E4D2E',
    tabInactive: '#C9E3CF',
    tabActive: '#FFD86C',
    players: [
      { bg: '#23479C', fg: '#FFFFFF' },
      { bg: '#2F8A45', fg: '#FFFFFF' },
      { bg: '#C97B2E', fg: '#FFFFFF' },
      { bg: '#6B4A8C', fg: '#FFFFFF' },
      { bg: '#B8322A', fg: '#FFFFFF' },
      { bg: '#E2B84A', fg: '#1C2A21' },
      { bg: '#B5578A', fg: '#FFFFFF' },
      { bg: '#3A9FA0', fg: '#FFFFFF' },
      { bg: '#6E7F3A', fg: '#FFFFFF' },
      { bg: '#8C9AA8', fg: '#1C2A21' },
    ],
    guest: { bg: '#FBFAF5', fg: '#1C2A21', border: '#7C8173' },
  },
  radius: { card: 10, button: 10, control: 8, pill: 999, sheet: 18 },
  shadow: {
    card: '0 2px 8px rgba(28,42,33,0.14)',
    raised: '0 10px 24px rgba(28,42,33,0.26)',
    button: '0 3px 0 rgba(28,42,33,0.35)',
  },
};
