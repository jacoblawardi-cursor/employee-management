import { Platform } from 'react-native';

export const COLORS = {
  bg: '#090d1a',
  bgDeep: '#050812',
  surface: '#11172a',
  surfaceAlt: '#171f38',
  parchment: '#f4e4bc',
  parchmentBorder: '#9e7428',
  parchmentInk: '#2b1b0a',
  gold: '#ffd700',
  goldMid: '#c69b3a',
  goldDark: '#7a5405',
  cyan: '#38bdf8',
  cyanBright: '#00e5ff',
  emerald: '#2ecc71',
  crimson: '#ef4444',
  orange: '#ff6b35',
  purple: '#a855f7',
  text: '#f8fafc',
  textMuted: '#94a3b8',
  border: '#283454',
  // Classic SNES Chrono Trigger blue-silver dialog window
  ctBlueTop: '#1b3a84',
  ctBlueMid: '#102458',
  ctBlueBottom: '#091336',
  ctBorder: '#e2e8f0',
};

export const FONT_PIXEL = Platform.select({
  ios: 'Courier-Bold',
  android: 'monospace',
  default: 'monospace',
});

export const FONT_TITLE = Platform.select({
  ios: 'Georgia-Bold',
  android: 'serif',
  default: 'Georgia, serif',
});
