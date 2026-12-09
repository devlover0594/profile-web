import type { CSSProperties } from 'react';
import type { BackgroundStyle, SiteConfig } from '../types/school';
import type { ThemeConceptMeta } from './themes';

export interface BackgroundPresetMeta {
  id: string;
  name: string;
  description: string;
}

export interface BackgroundStyleMeta {
  id: BackgroundStyle;
  name: string;
  description: string;
}

export const BACKGROUND_STYLE_LIST: BackgroundStyleMeta[] = [
  {
    id: 'theme',
    name: 'Bawaan Tema',
    description: 'Mengikuti warna dasar konsep tampilan yang dipilih (polos / bersih).',
  },
  {
    id: 'gradient',
    name: 'Gradien Halus',
    description: 'Latar gradasi warna lembut yang mengalir di seluruh halaman.',
  },
  {
    id: 'mesh',
    name: 'Mesh Gradient',
    description: 'Beberapa noda warna (blurred blobs) bertumpuk memberi kesan modern & hidup.',
  },
  {
    id: 'pattern',
    name: 'Pola Geometris',
    description: 'Motif berulang halus (titik, garis, kisi) sebagai tekstur latar.',
  },
  {
    id: 'image',
    name: 'Gambar / Foto',
    description: 'Pakai foto kampus dari Storage sebagai latar dengan lapisan redup opsional.',
  },
];

export const GRADIENT_PRESETS: (BackgroundPresetMeta & { light: string; dark: string })[] = [
  { id: 'aurora', name: 'Aurora', description: 'Biru-langit ke lavender lembut', light: 'linear-gradient(135deg,#E0F2FE 0%,#EEF2FF 45%,#ECFEFF 100%)', dark: 'linear-gradient(135deg,#0B1220 0%,#1E1B4B 55%,#0F172A 100%)' },
  { id: 'sunset', name: 'Sunset', description: 'Peach ke mawar hangat', light: 'linear-gradient(135deg,#FFF7ED 0%,#FEE2E2 50%,#FCE7F3 100%)', dark: 'linear-gradient(135deg,#1A1025 0%,#3B1D3A 55%,#1E1B2E 100%)' },
  { id: 'ocean', name: 'Ocean', description: 'Cyan ke biru telaga', light: 'linear-gradient(135deg,#ECFEFF 0%,#E0F2FE 50%,#DBEAFE 100%)', dark: 'linear-gradient(135deg,#042F2E 0%,#0C4A6E 55%,#0F172A 100%)' },
  { id: 'forest', name: 'Forest', description: 'Hijau mint ke lime', light: 'linear-gradient(135deg,#F0FDF4 0%,#ECFCCB 55%,#D9F99D 100%)', dark: 'linear-gradient(135deg,#052E16 0%,#14532D 55%,#0F172A 100%)' },
  { id: 'candy', name: 'Candy', description: 'Pink ke violet pastel', light: 'linear-gradient(135deg,#FDF2F8 0%,#EDE9FE 50%,#E0F2FE 100%)', dark: 'linear-gradient(135deg,#2E1065 0%,#4A044E 55%,#1E1B4B 100%)' },
];

export const MESH_PRESETS: (BackgroundPresetMeta & { light: string; dark: string })[] = [
  {
    id: 'mesh-blue', name: 'Biru Kabut', description: 'Noda biru & cyan lembut',
    light: 'radial-gradient(50% 55% at 15% 20%, rgba(59,130,246,0.18), transparent 60%), radial-gradient(45% 50% at 85% 15%, rgba(34,211,238,0.16), transparent 60%), radial-gradient(55% 60% at 75% 85%, rgba(99,102,241,0.14), transparent 62%)',
    dark: 'radial-gradient(50% 55% at 15% 20%, rgba(56,189,248,0.22), transparent 60%), radial-gradient(45% 50% at 85% 15%, rgba(63,81,181,0.28), transparent 60%), radial-gradient(55% 60% at 75% 85%, rgba(13,148,136,0.22), transparent 62%)',
  },
  {
    id: 'mesh-violet', name: 'Ungu Neon', description: 'Noda violet & magenta',
    light: 'radial-gradient(48% 52% at 20% 25%, rgba(139,92,246,0.18), transparent 60%), radial-gradient(45% 50% at 80% 20%, rgba(236,72,153,0.14), transparent 60%), radial-gradient(55% 60% at 70% 85%, rgba(59,130,246,0.14), transparent 62%)',
    dark: 'radial-gradient(48% 52% at 20% 25%, rgba(167,139,250,0.26), transparent 60%), radial-gradient(45% 50% at 80% 20%, rgba(236,72,153,0.22), transparent 60%), radial-gradient(55% 60% at 70% 85%, rgba(59,130,246,0.22), transparent 62%)',
  },
  {
    id: 'mesh-warm', name: 'Hangam Senja', description: 'Noda oranye & amber',
    light: 'radial-gradient(50% 55% at 18% 22%, rgba(251,146,60,0.18), transparent 60%), radial-gradient(45% 50% at 82% 18%, rgba(244,114,182,0.14), transparent 60%), radial-gradient(55% 60% at 72% 85%, rgba(250,204,21,0.16), transparent 62%)',
    dark: 'radial-gradient(50% 55% at 18% 22%, rgba(251,146,60,0.22), transparent 60%), radial-gradient(45% 50% at 82% 18%, rgba(217,70,239,0.2), transparent 60%), radial-gradient(55% 60% at 72% 85%, rgba(245,158,11,0.22), transparent 62%)',
  },
  {
    id: 'mesh-emerald', name: 'Zamrud', description: 'Noda hijau & teal',
    light: 'radial-gradient(50% 55% at 20% 20%, rgba(16,185,129,0.16), transparent 60%), radial-gradient(45% 50% at 80% 25%, rgba(45,212,191,0.16), transparent 60%), radial-gradient(55% 60% at 70% 85%, rgba(132,204,22,0.14), transparent 62%)',
    dark: 'radial-gradient(50% 55% at 20% 20%, rgba(16,185,129,0.24), transparent 60%), radial-gradient(45% 50% at 80% 25%, rgba(20,184,166,0.22), transparent 60%), radial-gradient(55% 60% at 70% 85%, rgba(5,150,105,0.22), transparent 62%)',
  },
];

export const PATTERN_PRESETS: BackgroundPresetMeta[] = [
  { id: 'dots', name: 'Titik (Dots)', description: 'Grid titik halus' },
  { id: 'grid', name: 'Kisi (Grid)', description: 'Garis kisi kotak' },
  { id: 'diagonal', name: 'Garis Diagonal', description: 'Strip miring berulang' },
  { id: 'plus', name: 'Tanda Plus', description: 'Motif + tersebar' },
  { id: 'zigzag', name: 'Zigzag', description: 'Gelombang segitiga' },
];

export const CUSTOM_PRESET: BackgroundPresetMeta = {
  id: 'custom',
  name: 'Kustom',
  description: 'Bangun dari warna pilihan Anda sendiri (color picker bebas).',
};

export const DEFAULT_CUSTOM_COLORS = {
  from: '#0EA5E9',
  to: '#6366F1',
  accent: '#22D3EE',
  angle: 135,
};

function safeHex(value: unknown, fallback: string): string {
  const s = String(value ?? '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
}

function hexToRgba(hex: string, alpha: number): string {
  const h = safeHex(hex, '#000000').slice(1);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function clampAngle(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_CUSTOM_COLORS.angle;
  return ((Math.round(n) % 360) + 360) % 360;
}

function buildCustomGradient(config: SiteConfig): string {
  const angle = clampAngle(config.bgGradientAngle);
  const c1 = safeHex(config.bgColorFrom, DEFAULT_CUSTOM_COLORS.from);
  const c2 = safeHex(config.bgColorTo, DEFAULT_CUSTOM_COLORS.to);
  const c3 = safeHex(config.bgColorAccent, '');
  return c3
    ? `linear-gradient(${angle}deg, ${c1}, ${c2}, ${c3})`
    : `linear-gradient(${angle}deg, ${c1}, ${c2})`;
}

function buildCustomMesh(config: SiteConfig): string {
  const c1 = safeHex(config.bgColorFrom, DEFAULT_CUSTOM_COLORS.from);
  const c2 = safeHex(config.bgColorTo, DEFAULT_CUSTOM_COLORS.to);
  const c3 = safeHex(config.bgColorAccent, DEFAULT_CUSTOM_COLORS.accent);
  return (
    `radial-gradient(50% 55% at 15% 20%, ${hexToRgba(c1, 0.4)}, transparent 60%),` +
    `radial-gradient(45% 50% at 85% 18%, ${hexToRgba(c2, 0.38)}, transparent 60%),` +
    `radial-gradient(55% 60% at 72% 85%, ${hexToRgba(c3, 0.34)}, transparent 62%)`
  );
}

function patternSvg(id: string, color: string): { image: string; size: string } {
  const c = color;
  switch (id) {
    case 'dots':
      return {
        size: '22px 22px',
        image: `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='2' cy='2' r='1.5' fill='${c}'/></svg>`,
      };
    case 'grid':
      return {
        size: '40px 40px',
        image: `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M40 0H0V40' fill='none' stroke='${c}' stroke-width='1'/></svg>`,
      };
    case 'diagonal':
      return {
        size: '14px 14px',
        image: `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14'><path d='M-2 4 L4 -2 M0 14 L14 0 M10 16 L16 10' stroke='${c}' stroke-width='1'/></svg>`,
      };
    case 'plus':
      return {
        size: '28px 28px',
        image: `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><path d='M14 10v8M10 14h8' stroke='${c}' stroke-width='1.4'/></svg>`,
      };
    case 'zigzag':
      return {
        size: '24px 14px',
        image: `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='14'><path d='M0 10 L6 4 L12 10 L18 4 L24 10' fill='none' stroke='${c}' stroke-width='1.4'/></svg>`,
      };
    default:
      return {
        size: '22px 22px',
        image: `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='2' cy='2' r='1.5' fill='${c}'/></svg>`,
      };
  }
}

export interface ResolvedBackground {
  style: CSSProperties;
  className: string;
}

/**
 * Returns a fixed full-screen background layer style for the given config/theme.
 * Returns null when the background should simply follow the theme (no extra layer).
 */
export function resolveBackground(
  config: SiteConfig,
  theme: ThemeConceptMeta
): ResolvedBackground | null {
  const isDark = theme.isDark;
  const animated = Boolean(config.bgAnimated);

  switch (config.bgStyle) {
    case 'gradient': {
      const preset = GRADIENT_PRESETS.find((p) => p.id === config.bgPreset) || GRADIENT_PRESETS[0];
      const base = config.bgPreset === 'custom'
        ? buildCustomGradient(config)
        : (isDark ? preset.dark : preset.light);
      return {
        style: { backgroundImage: base, backgroundColor: theme.swatchBg, backgroundSize: animated ? '220% 220%' : 'cover' },
        className: animated ? 'bg-animate-pan' : '',
      };
    }
    case 'mesh': {
      const preset = MESH_PRESETS.find((p) => p.id === config.bgPreset) || MESH_PRESETS[0];
      const base = config.bgPreset === 'custom'
        ? buildCustomMesh(config)
        : (isDark ? preset.dark : preset.light);
      return {
        style: { backgroundImage: base, backgroundColor: theme.swatchBg, backgroundSize: '140% 140%', backgroundPosition: 'center' },
        className: animated ? 'bg-animate-mesh' : '',
      };
    }
    case 'pattern': {
      const color = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.06)';
      const { image, size } = patternSvg(config.bgPreset, color);
      return {
        style: {
          backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(image)}")`,
          backgroundColor: theme.swatchBg,
          backgroundSize: size,
          backgroundRepeat: 'repeat',
        },
        className: '',
      };
    }
    case 'image': {
      const url = (config.bgImageUrl || '').trim();
      if (!url) return null;
      const dim = Math.max(0, Math.min(90, Number(config.bgImageOpacity) || 40));
      const veil = isDark
        ? `linear-gradient(rgba(8,12,20,${dim / 100}), rgba(8,12,20,${dim / 100}))`
        : `linear-gradient(rgba(255,255,255,${Math.min(0.9, dim / 110)}), rgba(255,255,255,${Math.min(0.9, dim / 110)}))`;
      return {
        style: {
          backgroundImage: `${veil}, url(${JSON.stringify(url)})`,
          backgroundColor: theme.swatchBg,
          backgroundSize: 'cover, cover',
          backgroundPosition: 'center, center',
          backgroundRepeat: 'no-repeat, no-repeat',
        },
        className: '',
      };
    }
    case 'theme':
    default:
      return null;
  }
}
