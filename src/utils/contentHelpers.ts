import {
  LayoutStyle,
  NewsArticle,
  SectionKind,
  ThemeConcept,
} from '../types/school';

const VALID_THEMES: ThemeConcept[] = [
  'parallax',
  'minimalist',
  'bento',
  'glassmorphism',
  'neumorphism',
  'neo-brutalism',
  'dark-mode',
  'retro-y2k',
];

const VALID_LAYOUTS: LayoutStyle[] = [
  'hero-featured',
  'split-screen',
  'grid-cards',
  'asymmetrical',
  'horizontal-infinite',
];

const VALID_SECTIONS: SectionKind[] = [
  'hero',
  'profile',
  'majors',
  'news',
  'videos',
  'activities',
  'contact',
];

export function isValidThemeConcept(value: string): value is ThemeConcept {
  return VALID_THEMES.includes(value as ThemeConcept);
}

export function isValidLayoutStyle(value: string): value is LayoutStyle {
  return VALID_LAYOUTS.includes(value as LayoutStyle);
}

export function isValidSectionKind(value: string): value is SectionKind {
  return VALID_SECTIONS.includes(value as SectionKind);
}

export function reorderItemsById<T extends { id: string; order: number }>(
  items: T[],
  activeId: string,
  overId: string
): T[] {
  if (activeId === overId) return items;
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const fromIndex = sorted.findIndex((item) => item.id === activeId);
  const toIndex = sorted.findIndex((item) => item.id === overId);
  if (fromIndex === -1 || toIndex === -1) return items;

  const updated = [...sorted];
  const [moved] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, moved);

  return updated.map((item, idx) => ({
    ...item,
    order: idx,
  }));
}

export function moveItemByStep<T extends { id: string; order: number }>(
  items: T[],
  id: string,
  direction: 'up' | 'down'
): T[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((item) => item.id === id);
  if (index === -1) return items;

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= sorted.length) return items;

  const updated = [...sorted];
  const temp = updated[index];
  updated[index] = updated[targetIndex];
  updated[targetIndex] = temp;

  return updated.map((item, idx) => ({
    ...item,
    order: idx,
  }));
}

export interface ParsedVideoUrl {
  kind: 'youtube' | 'vimeo' | 'mp4' | 'external';
  embedUrl: string;
}

export function parseVideoEmbedUrl(rawUrl: string): ParsedVideoUrl {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: 'external', embedUrl: '' };
  }

  // YouTube watch / share / embed URLs
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // Vimeo URLs
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      kind: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  // Direct MP4/WebM video file
  if (/\.(mp4|webm|ogg)(?:\?.*)?$/i.test(trimmed)) {
    return {
      kind: 'mp4',
      embedUrl: trimmed,
    };
  }

  return {
    kind: 'external',
    embedUrl: trimmed,
  };
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function createExcerpt(html: string, maxLength = 150): string {
  const text = stripHtmlToText(html);
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

export function filterNewsArticles(
  articles: NewsArticle[],
  category: string,
  searchQuery: string
): NewsArticle[] {
  const normalizedCat = category.trim().toLowerCase();
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return [...articles]
    .sort((a, b) => a.order - b.order)
    .filter((item) => {
      const catMatches =
        !normalizedCat ||
        normalizedCat === 'semua' ||
        item.category.toLowerCase() === normalizedCat;
      if (!catMatches) return false;
      if (!normalizedQuery) return true;
      const haystack = `${item.title} ${item.summary} ${item.author} ${item.category}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
}

export interface InquiryInput {
  studentName: string;
  email: string;
  phone: string;
  targetMajor: string;
  message: string;
}

export function validateInquiry(input: InquiryInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (input.studentName.trim().length < 2) {
    errors.studentName = 'Nama lengkap minimal 2 karakter.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Format alamat email tidak valid.';
  }
  const digits = input.phone.replace(/[^\d+]/g, '');
  if (digits.length < 8) {
    errors.phone = 'Nomor telepon / WhatsApp minimal 8 digit.';
  }
  if (!input.targetMajor.trim()) {
    errors.targetMajor = 'Pilih program kejuruan yang diminati.';
  }
  if (input.message.trim().length < 5) {
    errors.message = 'Tulis pertanyaan atau catatan singkat (minimal 5 karakter).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
