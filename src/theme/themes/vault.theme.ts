import type { ThemeSource } from '@/theme/theme.types';
import { base } from './base.theme';

/**
 * Post-apocalyptic shelter terminal: soft phosphor green on dark green-grey screens, amber as the
 * second colour, square panels, a blinking cursor and glowing progress bars. Everything in
 * Scorify Terminal (Share Tech Mono), text and scores included.
 */
export const vault: ThemeSource = {
  ...base,
  id: 'vault',
  // The terminal's black, its phosphor green and amber, and the screen's dark green.
  preview: { swatches: ['#0B140F', '#8BD9A3', '#E3B866', '#101B15'] },
  fonts: {
    display: 'ScorifyTerminal_400Regular',
    displayBold: 'ScorifyTerminal_400Regular',
    body: 'ScorifyTerminal_400Regular',
    bodyMedium: 'ScorifyTerminal_400Regular',
    bodySemi: 'ScorifyTerminal_400Regular',
    bodyBold: 'ScorifyTerminal_400Regular',
    bodyHeavy: 'ScorifyTerminal_400Regular',
    mono: 'ScorifyTerminal_400Regular',
    monoBold: 'ScorifyTerminal_400Regular',
  },
  colors: {
    ...base.colors,
    medalOnSurface: { gold: '#B87D19', silver: '#808A96', bronze: '#BB7A55' },
    bg: '#101B15',
    onBg: '#A8DDB6',
    onBgMuted: '#85AE90',
    surface: '#16261D',
    cardBorder: '#2C4A37',
    surfaceAlt: '#1C3024',
    text: '#B5E6C1',
    textMuted: '#95C5A2',
    border: '#243D2D',
    inputBorder: '#4F7A5D',
    // A dark knob: the default light one fades into the light on track.
    switchKnob: '#0E1812',
    placeholder: '#9CC3A5',
    primary: '#8BD9A3',
    onPrimary: '#0E1812',
    primaryRelief: '#3F7A52',
    primarySoft: '#1F3A2A',
    accent: '#8BD9A3',
    accentStrong: '#B5E6C1',
    hero: '#0B140F',
    onHero: '#B5E6C1',
    heroMuted: '#8BB597',
    heroSoft: 'rgba(139,217,163,0.10)',
    heroSegText: '#A8DDB6',
    rarity: { rare: '#63B3FF', epic: '#D195FF' },
    backdrop: '#060C08',
    backdropText: '#93B39B',
    track: '#243D2D',
    danger: '#F1977A',
    success: '#8BD9A3',
    successText: '#8BD9A3',
    // The amber of the warnings: the success green is the primary's mint.
    runningCard: { bg: '#E3B866', fg: '#0E1812' },
    warningBg: '#2E2A17',
    warningText: '#E3B866',
    chipBg: '#1C3024',
    chipText: '#A8DDB6',
    tabBar: '#0B140F',
    tabInactive: '#87A78F',
    tabActive: '#8BD9A3',
    players: [
      { bg: '#6FD1D1', fg: '#0E1812' },
      { bg: '#8BD9A3', fg: '#0E1812' },
      { bg: '#E3B866', fg: '#0E1812' },
      { bg: '#7FB5D9', fg: '#0E1812' },
      { bg: '#E0876B', fg: '#0E1812' },
      { bg: '#B8A06A', fg: '#0E1812' },
      { bg: '#D9A3C6', fg: '#0E1812' },
      { bg: '#5FB8A8', fg: '#0E1812' },
      { bg: '#C9D98B', fg: '#0E1812' },
      { bg: '#9FB0A4', fg: '#0E1812' },
    ],
    guest: { bg: '#16261D', fg: '#A8DDB6', border: '#578265' },
  },
  radius: { card: 4, button: 4, control: 4, pill: 4, sheet: 8 },
  shadow: {
    card: '0 0 0 1px rgba(139,217,163,0.08)',
    raised: '0 10px 28px rgba(0,0,0,0.5)',
    button: '0 0 10px rgba(139,217,163,0.25)',
  },
  effects: { terminal: true },
};
