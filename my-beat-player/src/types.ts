export type AspectRatioKey = '9:16' | '1:1' | '16:9';

export interface AspectRatioSpec {
  key: AspectRatioKey;
  label: string;
  sublabel: string;
  width: number;
  height: number;
}

export const ASPECT_RATIOS: Record<AspectRatioKey, AspectRatioSpec> = {
  '9:16': {
    key: '9:16',
    label: '9:16',
    sublabel: '1080×1920',
    width: 1080,
    height: 1920,
  },
  '1:1': {
    key: '1:1',
    label: '1:1',
    sublabel: '1080×1080',
    width: 1080,
    height: 1080,
  },
  '16:9': {
    key: '16:9',
    label: '16:9',
    sublabel: '1920×1080',
    width: 1920,
    height: 1080,
  },
};

export type VisualMode =
  | 'single'
  | 'channels'
  | 'dual'
  | 'vortex'
  | 'cineblur'
  | 'swissgrid'
  | 'zine';

export interface VisualModePreset {
  id: VisualMode;
  code: string;
  name: string;
  tag: string;
  description: string;
  recommendedTheme?: ThemePreset;
}

export const VISUAL_MODE_LIBRARY: VisualModePreset[] = [
  {
    id: 'single',
    code: '01',
    name: 'TP-01 HARDWARE',
    tag: 'HARDWARE',
    description: 'Minimalist field frame, reactive square art, oscilloscope & L/R peak dB meters.',
  },
  {
    id: 'channels',
    code: '02',
    name: '4-STEM LANES',
    tag: 'TELEMETRY',
    description: '4 stacked horizontal stem lanes (Drums, Bass, Melodic, Vocals) with live scopes.',
  },
  {
    id: 'dual',
    code: '03',
    name: 'DUAL VECTORSCOPE',
    tag: 'ANALYSIS',
    description: 'Split-screen 64-band FFT spectrum analyzer + stereo Lissajous phase goniometer.',
  },
  {
    id: 'vortex',
    code: '04',
    name: 'KARMAN VORTEX',
    tag: 'GENERATIVE',
    description: 'Grainy monochrome fluid streamlines & stippled particles swirling around a bass void.',
    recommendedTheme: 'obsidian',
  },
  {
    id: 'cineblur',
    code: '05',
    name: 'CINE SHUTTER',
    tag: 'ATMOSPHERIC',
    description: 'Step-printed shutter drag trails, sodium-vapor light streaks & warm halation.',
    recommendedTheme: 'crimson',
  },
  {
    id: 'swissgrid',
    code: '06',
    name: 'SWISS SLIT-SCAN',
    tag: 'EDITORIAL',
    description: 'Modular architectural grid with 4-point star nodes, knockout cells & slit-scan edge.',
    recommendedTheme: 'crimson',
  },
  {
    id: 'zine',
    code: '07',
    name: 'ZINE LOOKBOOK',
    tag: 'COLLAGE',
    description: 'Oversizedcre*ate masthead, torn-paper collage cutout, fold creases & tape.',
    recommendedTheme: 'crimson',
  },
];

export type AudioSourceMode = 'master' | 'stems';
export type StemId = 'drums' | 'bass' | 'melodic' | 'vocals';

export interface StemMetadata {
  id: StemId;
  code: string;
  label: string;
  fileName: string | null;
  loaded: boolean;
  muted: boolean;
  solo: boolean;
}

export type ThemePreset = 'obsidian' | 'paper' | 'crimson' | 'custom';

export interface ThemeColors {
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  accent: string;
  gridAlpha: number;
}

export const THEME_PRESETS: Record<'obsidian' | 'paper' | 'crimson', ThemeColors> = {
  obsidian: {
    background: '#0D0D0F',
    surface: '#141418',
    foreground: '#F4F4F6',
    muted: '#7E7E8A',
    border: '#27272E',
    accent: '#FF5500',
    gridAlpha: 0.14,
  },
  paper: {
    background: '#ECEAE4',
    surface: '#E2DFD7',
    foreground: '#141413',
    muted: '#6E6C66',
    border: '#C7C4BC',
    accent: '#FF4400',
    gridAlpha: 0.22,
  },
  crimson: {
    background: '#6E1014',
    surface: '#49080B',
    foreground: '#F7F2EB',
    muted: '#D4A5A7',
    border: '#9E3338',
    accent: '#FF2A1F',
    gridAlpha: 0.24,
  },
};

export interface VisualizerConfig {
  aspectRatio: AspectRatioKey;
  visualMode: VisualMode;
  audioSourceMode: AudioSourceMode;
  trackTitle: string;
  producerTag: string;
  bpm: string;
  musicalKey: string;
  serialCode: string;
  editorialSubtext: string;
  themePreset: ThemePreset;
  customBg: string;
  customFg: string;
  customAccent: string;
  crtOverlay: boolean;
  filmGrain: boolean;
  showGrid: boolean;
  bassReactivity: number; // 0 to 1
  waveformGain: number; // 0.5 to 2.5
}
