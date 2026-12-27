import type { ThemeSource } from '@/theme/theme.types';
import { base } from './base.theme';

/**
 * Far-away galaxy mood: white trooper-armour cards with black trim on deep space, laser-blue neon
 * glow, desert-ochre buttons and twinkling stars.
 */
export const galaxy: ThemeSource = {
  ...base,
  fonts: { ...base.fonts, display: 'ScorifySpace_900Black', displayBold: 'ScorifySpace_700Bold' },
  id: 'galaxy',
  dark: true,
  colors: {
    ...base.colors,
    medalOnSurface: { gold: '#956614', silver: '#66707C', bronze: '#9D603F' },
    bg: '#05060A',
    onBg: '#F5F3E7',
    onBgMuted: '#A7ACBD',
    // Armour plates: off-white with black trim.
    surface: '#F2F3F5',
    cardBorder: '#15171C',
    surfaceAlt: '#E2E4E8',
    text: '#0B0C10',
    textMuted: '#454956',
    border: '#C9CDD4',
    inputBorder: '#15171C',
    placeholder: '#4F525E',
    primary: '#AF7E35',
    onPrimary: '#05060A',
    primarySoft: '#FFF6B3',
    accent: '#004ABB',
    accentStrong: '#0A4BA3',
    hero: '#000000',
    onHero: '#F5F3E7',
    heroMuted: '#A7ACBD',
    heroSoft: 'rgba(77,166,255,0.14)',
    heroSegText: '#D7D9E2',
    backdrop: '#000000',
    backdropText: '#989DA8',
    track: '#D5D8DE',
    danger: '#A90000',
    success: '#0E9F3E',
    successText: '#006011',
    // The neon blue of the glow, as the third light beside the header's black and the primary's bronze.
    runningCard: { bg: '#4DA6FF', fg: '#05060A' },
    warningBg: '#FFF6B3',
    warningText: '#3A3200',
    chipBg: '#E2E4E8',
    chipText: '#15171C',
    tabBar: '#000000',
    tabInactive: '#9095A8',
    tabActive: '#FFE81F',
    // Laser-sword colours.
    players: [
      { bg: '#4DA6FF', fg: '#05060A' },
      { bg: '#3DDC6A', fg: '#05060A' },
      { bg: '#FF9A3D', fg: '#05060A' },
      { bg: '#B266FF', fg: '#05060A' },
      { bg: '#FF4D4D', fg: '#05060A' },
      { bg: '#FFE81F', fg: '#05060A' },
      { bg: '#FF7AC6', fg: '#05060A' },
      { bg: '#3DE0E0', fg: '#05060A' },
      { bg: '#B6F04D', fg: '#05060A' },
      { bg: '#15171C', fg: '#F2F3F5' },
    ],
    guest: { bg: '#F2F3F5', fg: '#15171C', border: '#616671' },
  },
  shadow: {
    card: '0 4px 16px rgba(0,0,0,0.6)',
    raised: '0 8px 28px rgba(0,0,0,0.7)',
    button: '0 3px 0 rgba(0,0,0,0.8)',
  },
  effects: { neon: '#4DA6FF', starfield: true, twinkle: true },
};
