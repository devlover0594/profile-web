import { LayoutStyle, ThemeConcept } from '../types/school';

export interface ThemeConceptMeta {
  id: ThemeConcept;
  name: string;
  description: string;
  swatchBg: string;
  swatchSurface: string;
  swatchAccent: string;
  pageBg: string;
  textPrimary: string;
  textMuted: string;
  headerClass: string;
  cardClass: string;
  cardAltClass: string;
  buttonPrimaryClass: string;
  buttonSecondaryClass: string;
  dividerClass: string;
  inputClass: string;
  headingFontClass: string;
  isDark: boolean;
}

export interface LayoutStyleMeta {
  id: LayoutStyle;
  name: string;
  description: string;
}

export const THEME_CONCEPTS: Record<ThemeConcept, ThemeConceptMeta> = {
  parallax: {
    id: 'parallax',
    name: 'Parallax Editorial',
    description:
      'Kedalaman visual berlapis saat menggulir, tipografi serif kuratorial, dan atmosfer kampus yang hangat.',
    swatchBg: '#F7F5F0',
    swatchSurface: '#FFFFFF',
    swatchAccent: '#14532D',
    pageBg: 'bg-[#F7F5F0] text-[#1C1917]',
    textPrimary: 'text-[#1C1917]',
    textMuted: 'text-[#57534E]',
    headerClass: 'bg-[#F7F5F0]/92 backdrop-blur-md border-b border-stone-200 text-[#1C1917]',
    cardClass: 'bg-white border border-stone-200/90 rounded-xl shadow-sm',
    cardAltClass: 'bg-[#EFECE4] border border-stone-200 rounded-xl',
    buttonPrimaryClass:
      'bg-[#14532D] text-white hover:bg-[#166534] rounded-lg transition-colors',
    buttonSecondaryClass:
      'bg-white text-[#1C1917] border border-stone-300 hover:bg-stone-100 rounded-lg transition-colors',
    dividerClass: 'border-stone-200',
    inputClass:
      'bg-white border border-stone-300 text-[#1C1917] placeholder:text-stone-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]/30',
    headingFontClass: 'font-display-serif',
    isDark: false,
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist UI',
    description:
      'Ruang kosong lega, garis pemisah tipis presisi, fokus mutlak pada keterbacaan dan hierarki konten.',
    swatchBg: '#FFFFFF',
    swatchSurface: '#F8FAFC',
    swatchAccent: '#0F172A',
    pageBg: 'bg-white text-[#0F172A]',
    textPrimary: 'text-[#0F172A]',
    textMuted: 'text-[#475569]',
    headerClass: 'bg-white/95 backdrop-blur-sm border-b border-neutral-200 text-[#0F172A]',
    cardClass: 'bg-white border border-neutral-200 rounded-lg',
    cardAltClass: 'bg-neutral-50 border border-neutral-200 rounded-lg',
    buttonPrimaryClass:
      'bg-[#0F172A] text-white hover:bg-slate-800 rounded-md transition-colors',
    buttonSecondaryClass:
      'bg-white text-[#0F172A] border border-neutral-300 hover:bg-neutral-50 rounded-md transition-colors',
    dividerClass: 'border-neutral-200',
    inputClass:
      'bg-white border border-neutral-300 text-[#0F172A] placeholder:text-neutral-400 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900/20',
    headingFontClass: 'font-display-sans tracking-tight',
    isDark: false,
  },
  bento: {
    id: 'bento',
    name: 'Bento Grid',
    description:
      'Kompartemen modular presisi seperti kotak bekal Jepang, menonjolkan program dan metrik secara terstruktur.',
    swatchBg: '#F4F5F7',
    swatchSurface: '#FFFFFF',
    swatchAccent: '#1D4ED8',
    pageBg: 'bg-[#F4F5F7] text-[#111827]',
    textPrimary: 'text-[#111827]',
    textMuted: 'text-[#4B5563]',
    headerClass: 'bg-[#F4F5F7]/92 backdrop-blur-md border-b border-slate-200/80 text-[#111827]',
    cardClass: 'bg-white border border-slate-200/90 rounded-2xl',
    cardAltClass: 'bg-[#E9EDF4] border border-slate-200 rounded-2xl',
    buttonPrimaryClass:
      'bg-[#1D4ED8] text-white hover:bg-[#1E40AF] rounded-xl transition-colors',
    buttonSecondaryClass:
      'bg-white text-[#111827] border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors',
    dividerClass: 'border-slate-200',
    inputClass:
      'bg-white border border-slate-300 text-[#111827] placeholder:text-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30',
    headingFontClass: 'font-display-sans tracking-tight',
    isDark: false,
  },
  glassmorphism: {
    id: 'glassmorphism',
    name: 'Glassmorphism',
    description:
      'Lapisan kaca buram semi-transparan di atas kanvas atmosferik biru-telaga lembut dengan kontras terjaga.',
    swatchBg: '#DCE8F2',
    swatchSurface: 'rgba(255,255,255,0.72)',
    swatchAccent: '#0F4C81',
    pageBg:
      'bg-gradient-to-br from-[#DCE8F2] via-[#EBF2F7] to-[#D6E4EC] text-[#0F172A]',
    textPrimary: 'text-[#0F172A]',
    textMuted: 'text-[#334155]',
    headerClass:
      'bg-white/70 backdrop-blur-xl border-b border-white/60 text-[#0F172A]',
    cardClass:
      'bg-white/72 backdrop-blur-xl border border-white/75 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)]',
    cardAltClass:
      'bg-white/55 backdrop-blur-lg border border-white/60 rounded-2xl',
    buttonPrimaryClass:
      'bg-[#0F4C81] text-white hover:bg-[#0C3D68] rounded-xl shadow-sm transition-colors',
    buttonSecondaryClass:
      'bg-white/80 backdrop-blur-md text-[#0F172A] border border-white/80 hover:bg-white rounded-xl transition-colors',
    dividerClass: 'border-slate-300/60',
    inputClass:
      'bg-white/80 backdrop-blur-md border border-slate-300/80 text-[#0F172A] placeholder:text-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30',
    headingFontClass: 'font-display-sans tracking-tight',
    isDark: false,
  },
  neumorphism: {
    id: 'neumorphism',
    name: 'Neumorphism & Clay',
    description:
      'Permukaan lembut timbul 3D dengan bayangan ganda yang empuk, nyaman dipandang, dan taktil.',
    swatchBg: '#E9EEF5',
    swatchSurface: '#E9EEF5',
    swatchAccent: '#1E40AF',
    pageBg: 'bg-[#E9EEF5] text-[#1E293B]',
    textPrimary: 'text-[#1E293B]',
    textMuted: 'text-[#475569]',
    headerClass:
      'bg-[#E9EEF5]/95 backdrop-blur-sm border-b border-[#D5DDE8] text-[#1E293B]',
    cardClass: 'neumorphic-card rounded-2xl',
    cardAltClass: 'neumorphic-inset rounded-2xl',
    buttonPrimaryClass:
      'bg-[#1E40AF] text-white hover:bg-[#1E3A8A] rounded-xl shadow-[4px_4px_10px_#c3ccd9,-4px_-4px_10px_#ffffff] transition-all',
    buttonSecondaryClass:
      'bg-[#E9EEF5] text-[#1E293B] hover:bg-[#E2E8F0] rounded-xl shadow-[4px_4px_10px_#c8d0dc,-4px_-4px_10px_#ffffff] transition-all',
    dividerClass: 'border-[#D1DAE6]',
    inputClass:
      'neumorphic-inset text-[#1E293B] placeholder:text-slate-500 rounded-xl px-3 py-2 border-0 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/30',
    headingFontClass: 'font-display-sans tracking-tight',
    isDark: false,
  },
  'neo-brutalism': {
    id: 'neo-brutalism',
    name: 'Neo-Brutalism',
    description:
      'Border hitam tegas, bayangan offset solid, kontras tinggi dengan aksen kuning kunyit dan biru kobalt.',
    swatchBg: '#FAF6EE',
    swatchSurface: '#FACC15',
    swatchAccent: '#111111',
    pageBg: 'bg-[#FAF6EE] text-[#111111]',
    textPrimary: 'text-[#111111]',
    textMuted: 'text-[#374151]',
    headerClass: 'bg-[#FAF6EE] border-b-2 border-[#111111] text-[#111111]',
    cardClass: 'bg-white brutal-card rounded-lg',
    cardAltClass: 'bg-[#FEF08A] brutal-card rounded-lg',
    buttonPrimaryClass:
      'bg-[#FACC15] text-[#111111] font-semibold brutal-btn rounded-md',
    buttonSecondaryClass:
      'bg-white text-[#111111] font-semibold brutal-btn rounded-md',
    dividerClass: 'border-[#111111]',
    inputClass:
      'bg-white border-2 border-[#111111] text-[#111111] placeholder:text-neutral-500 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]',
    headingFontClass: 'font-display-sans tracking-tight',
    isDark: false,
  },
  'dark-mode': {
    id: 'dark-mode',
    name: 'Dark Mode',
    description:
      'Kanvas obsidian elegan dengan kompensasi optik tipografi, menonjolkan fotografi kampus dan aksen amber hangat.',
    swatchBg: '#0B111B',
    swatchSurface: '#131C2B',
    swatchAccent: '#F59E0B',
    pageBg: 'bg-[#0B111B] text-[#F1F5F9]',
    textPrimary: 'text-[#F1F5F9]',
    textMuted: 'text-[#94A3B8]',
    headerClass: 'bg-[#0B111B]/92 backdrop-blur-md border-b border-slate-800 text-[#F1F5F9]',
    cardClass: 'bg-[#131C2B] border border-slate-800 rounded-xl',
    cardAltClass: 'bg-[#192336] border border-slate-700/80 rounded-xl',
    buttonPrimaryClass:
      'bg-[#F59E0B] text-[#0B111B] font-semibold hover:bg-[#D97706] rounded-lg transition-colors',
    buttonSecondaryClass:
      'bg-[#192336] text-[#F1F5F9] border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors',
    dividerClass: 'border-slate-800',
    inputClass:
      'bg-[#0F172A] border border-slate-700 text-[#F1F5F9] placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40',
    headingFontClass: 'font-display-sans tracking-wide',
    isDark: true,
  },
  'retro-y2k': {
    id: 'retro-y2k',
    name: 'Retro / Y2K',
    description:
      'Nuansa nostalgia web awal 2000-an: bingkai jendela geometris, warna kobalt cerah, dan aksen monospace.',
    swatchBg: '#F1EFE7',
    swatchSurface: '#FFFFFF',
    swatchAccent: '#1D4ED8',
    pageBg: 'bg-[#F1EFE7] text-[#1E293B]',
    textPrimary: 'text-[#1E293B]',
    textMuted: 'text-[#475569]',
    headerClass: 'bg-[#E2E8F0] border-b-2 border-[#1E293B] text-[#1E293B]',
    cardClass: 'bg-white retro-window rounded-none',
    cardAltClass: 'bg-[#DBEAFE] retro-window rounded-none',
    buttonPrimaryClass:
      'bg-[#1D4ED8] text-white border-2 border-[#1E293B] hover:bg-[#1E40AF] rounded-none shadow-[3px_3px_0_#1E293B] transition-all',
    buttonSecondaryClass:
      'bg-[#F8FAFC] text-[#1E293B] border-2 border-[#1E293B] hover:bg-[#E2E8F0] rounded-none shadow-[3px_3px_0_#1E293B] transition-all',
    dividerClass: 'border-[#1E293B]',
    inputClass:
      'bg-white border-2 border-[#1E293B] text-[#1E293B] placeholder:text-slate-500 rounded-none focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]',
    headingFontClass: 'font-mono-tabular tracking-tight',
    isDark: false,
  },
};

export const LAYOUT_STYLES: Record<LayoutStyle, LayoutStyleMeta> = {
  'hero-featured': {
    id: 'hero-featured',
    name: 'Hero / Featured Image',
    description:
      'Gambar kampus utama berukuran besar di bagian atas sebagai penarik perhatian pertama dengan sajian konten seimbang.',
  },
  'split-screen': {
    id: 'split-screen',
    name: 'Split Screen',
    description:
      'Membagi layar menjadi dua sisi sejajar: narasi informasi di satu sisi dan visual utama di sisi lainnya.',
  },
  'grid-cards': {
    id: 'grid-cards',
    name: 'Grid of Cards',
    description:
      'Menyusun jurusan, berita, video, dan kegiatan ke dalam kisi kartu terstruktur yang rapi dan seragam.',
  },
  asymmetrical: {
    id: 'asymmetrical',
    name: 'Asymmetrical Layout',
    description:
      'Komposisi kolom 70/30 dan penempatan bertingkat yang dinamis untuk ritme editorial artistik.',
  },
  'horizontal-infinite': {
    id: 'horizontal-infinite',
    name: 'Horizontal & Infinite Scroll',
    description:
      'Menggeser etalase jurusan dan video secara horizontal serta memuat berita bertahap saat menggulir.',
  },
};

export const THEME_CONCEPT_LIST = Object.values(THEME_CONCEPTS);
export const LAYOUT_STYLE_LIST = Object.values(LAYOUT_STYLES);
