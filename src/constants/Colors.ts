// The app palettes. Every colour comes from here, never a hard-coded value.
// Both palettes have the same keys; ThemeContext picks one (light, dark, or follow the phone).
// Chart colours were checked for colour-blind separation and contrast against each surface.

export type Palette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  onPrimary: string;
  accent: string;
  accentSoft: string;
  // protein (text-safe on surfaces) and its soft fill
  protein: string;
  proteinSoft: string;
  error: string;
  errorSoft: string;
  success: string;
  info: string;
  overlay: string;
  shadow: string;
  chartFood: string;
  chartWeight: string;
  chartWorkout: string;
  heroStart: string;
  heroEnd: string;
  onHero: string;
  onHeroMuted: string;
  heroChip: string;
  heroSheen: string;
  heroEdge: string;
  ripple: string;
  rippleOnColor: string;
};

export const lightColors: Palette = {
  background: '#F3F6F8',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF2F6',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  primary: '#0E9F6E',
  primaryDark: '#087A55',
  primarySoft: '#DDF5EB',
  onPrimary: '#FFFFFF',
  accent: '#FF6B4A',
  accentSoft: '#FFE8E2',
  protein: '#C2410C',
  proteinSoft: '#FFEDD5',
  error: '#E5484D',
  errorSoft: '#FDECEC',
  success: '#0E9F6E',
  info: '#3B82F6',
  overlay: 'rgba(15, 23, 42, 0.45)',
  shadow: '#0F172A',
  chartFood: '#D9690F',
  chartWeight: '#2F6FDE',
  chartWorkout: '#12925A',
  heroStart: '#0E9F6E',
  heroEnd: '#0B7F8C',
  onHero: '#FFFFFF',
  onHeroMuted: 'rgba(255, 255, 255, 0.82)',
  heroChip: 'rgba(255, 255, 255, 0.16)',
  heroSheen: 'rgba(255, 255, 255, 0.16)',
  heroEdge: 'rgba(255, 255, 255, 0.28)',
  ripple: 'rgba(15, 23, 42, 0.10)',
  rippleOnColor: 'rgba(255, 255, 255, 0.28)',
};

export const darkColors: Palette = {
  background: '#0B1120',
  surface: '#151E2E',
  surfaceAlt: '#1E293B',
  text: '#E8EDF5',
  textMuted: '#94A3B8',
  border: '#263244',
  primary: '#34D399',
  primaryDark: '#10B981',
  primarySoft: '#0F3B2E',
  onPrimary: '#052E20',
  accent: '#FF8A6B',
  accentSoft: '#3D2019',
  protein: '#FDBA74',
  proteinSoft: '#3A2414',
  error: '#F87171',
  errorSoft: '#3B1D1F',
  success: '#34D399',
  info: '#60A5FA',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
  chartFood: '#DC7F30',
  chartWeight: '#5B95F0',
  chartWorkout: '#26B57A',
  heroStart: '#0B7A57',
  heroEnd: '#0A5F6B',
  onHero: '#FFFFFF',
  onHeroMuted: 'rgba(255, 255, 255, 0.8)',
  heroChip: 'rgba(255, 255, 255, 0.12)',
  heroSheen: 'rgba(255, 255, 255, 0.10)',
  heroEdge: 'rgba(255, 255, 255, 0.18)',
  ripple: 'rgba(255, 255, 255, 0.12)',
  rippleOnColor: 'rgba(255, 255, 255, 0.24)',
};

// Home screen widget "glass": a see-through dark tint with white text, the same in light and dark mode,
// because it sits on the wallpaper, not on the app's background. (Widgets cannot blur what is behind them.)
// Fully transparent end of the hero sheen gradient.
export const clear = 'rgba(255, 255, 255, 0)';

export const widgetGlass = {
  background: 'rgba(15, 23, 42, 0.36)',
  border: 'rgba(255, 255, 255, 0.28)',
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.78)',
  button: 'rgba(255, 255, 255, 0.22)',
  track: 'rgba(255, 255, 255, 0.22)',
  good: '#6EE7B7',
  warn: '#FFB4A2',
  protein: '#FDBA74',
} as const;
