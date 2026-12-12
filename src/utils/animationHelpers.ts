import type {
  AnimationSpeed,
  BackgroundStyle,
  CardLayout,
  EntranceEffect,
  HeroImageEffect,
  LoadingEffect,
  SiteConfig,
  TeachersLayout,
} from '../types/school.ts';

const VALID_LOADING_EFFECTS: LoadingEffect[] = [
  'none',
  'preloader-spinner',
  'skeleton-screen',
  'progress-bar',
  'curtain-reveal',
];

const VALID_ENTRANCE_EFFECTS: EntranceEffect[] = [
  'none',
  'fade-in',
  'slide-up',
  'slide-in',
  'zoom-in',
  'blur-reveal',
];

const VALID_HERO_IMAGE_EFFECTS: HeroImageEffect[] = [
  'none',
  'blur-up',
  'ken-burns',
  'zoom-reveal',
  'crossfade',
];

const VALID_ANIMATION_SPEEDS: AnimationSpeed[] = ['cepat', 'normal', 'lambat'];

const VALID_BG_STYLES: BackgroundStyle[] = ['theme', 'gradient', 'mesh', 'pattern', 'image'];

export function isValidBackgroundStyle(value: string): value is BackgroundStyle {
  return VALID_BG_STYLES.includes(value as BackgroundStyle);
}

const VALID_TEACHERS_LAYOUTS: TeachersLayout[] = ['grid', 'carousel', 'coverflow', 'preview', 'list'];

export function isValidTeachersLayout(value: string): value is TeachersLayout {
  return VALID_TEACHERS_LAYOUTS.includes(value as TeachersLayout);
}

const VALID_CARD_LAYOUTS: CardLayout[] = ['grid', 'carousel', 'coverflow', 'spotlight', 'list'];

export function isValidCardLayout(value: string): value is CardLayout {
  return VALID_CARD_LAYOUTS.includes(value as CardLayout);
}

export function isValidLoadingEffect(value: string): value is LoadingEffect {
  return VALID_LOADING_EFFECTS.includes(value as LoadingEffect);
}

export function isValidEntranceEffect(value: string): value is EntranceEffect {
  return VALID_ENTRANCE_EFFECTS.includes(value as EntranceEffect);
}

export function isValidHeroImageEffect(value: string): value is HeroImageEffect {
  return VALID_HERO_IMAGE_EFFECTS.includes(value as HeroImageEffect);
}

export function isValidAnimationSpeed(value: string): value is AnimationSpeed {
  return VALID_ANIMATION_SPEEDS.includes(value as AnimationSpeed);
}

export interface SpeedTiming {
  duration: number;
  staggerStep: number;
}

export function getSpeedTiming(speed: AnimationSpeed): SpeedTiming {
  switch (speed) {
    case 'cepat':
      return { duration: 0.28, staggerStep: 0.045 };
    case 'lambat':
      return { duration: 0.7, staggerStep: 0.11 };
    case 'normal':
    default:
      return { duration: 0.48, staggerStep: 0.075 };
  }
}

export function getStaggerDelay(
  index: number,
  staggerEnabled: boolean,
  speed: AnimationSpeed,
  maxItems = 6
): number {
  if (!staggerEnabled || index <= 0) return 0;
  const { staggerStep } = getSpeedTiming(speed);
  const clampedIndex = Math.min(index, maxItems);
  return Number((clampedIndex * staggerStep).toFixed(3));
}

export type EntrancePose = {
  opacity: number;
  x?: number;
  y?: number;
  scale?: number;
  filter?: string;
};

export function getEntranceVariants(
  effect: EntranceEffect,
  reduceMotion = false
): {
  initial: EntrancePose;
  animate: EntrancePose;
} {
  if (reduceMotion || effect === 'none') {
    return {
      initial: { opacity: 1, x: 0, y: 0, scale: 1 },
      animate: { opacity: 1, x: 0, y: 0, scale: 1 },
    };
  }

  switch (effect) {
    case 'fade-in':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
      };
    case 'slide-in':
      return {
        initial: { opacity: 0, x: -24 },
        animate: { opacity: 1, x: 0 },
      };
    case 'zoom-in':
      return {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1 },
      };
    case 'blur-reveal':
      return {
        initial: { opacity: 0, y: 10, scale: 0.98, filter: 'blur(8px)' },
        animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
      };
    case 'slide-up':
    default:
      return {
        initial: { opacity: 0, y: 22 },
        animate: { opacity: 1, y: 0 },
      };
  }
}

export interface ParsedStatTarget {
  hasNumber: boolean;
  numericValue: number;
  prefix: string;
  suffix: string;
  useThousandsDot: boolean;
  decimals: number;
}

export function parseStatTarget(raw: string): ParsedStatTarget {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/);
  if (!match) {
    return {
      hasNumber: false,
      numericValue: 0,
      prefix: '',
      suffix: trimmed,
      useThousandsDot: false,
      decimals: 0,
    };
  }

  const [, prefix, numToken, suffix] = match;
  // Detect Indonesian thousands separator like "1.480" (dot followed by 3 digits)
  const isIndonesianThousands = /^\d{1,3}(?:\.\d{3})+$/.test(numToken);
  if (isIndonesianThousands) {
    const cleanInt = Number(numToken.replace(/\./g, ''));
    return {
      hasNumber: !Number.isNaN(cleanInt),
      numericValue: cleanInt,
      prefix,
      suffix,
      useThousandsDot: true,
      decimals: 0,
    };
  }

  const normalized = numToken.replace(',', '.');
  const numericValue = Number(normalized);
  const decimalPart = normalized.split('.')[1];
  return {
    hasNumber: !Number.isNaN(numericValue),
    numericValue: Number.isNaN(numericValue) ? 0 : numericValue,
    prefix,
    suffix,
    useThousandsDot: false,
    decimals: decimalPart ? decimalPart.length : 0,
  };
}

export function formatAnimatedStat(
  progressRatio: number,
  parsed: ParsedStatTarget,
  rawFallback: string
): string {
  if (!parsed.hasNumber) return rawFallback;
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const current = parsed.numericValue * clamped;

  let formattedNum: string;
  if (parsed.decimals > 0) {
    formattedNum = current.toFixed(parsed.decimals);
  } else {
    const rounded = Math.round(current);
    formattedNum = parsed.useThousandsDot
      ? rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
      : String(rounded);
  }

  return `${parsed.prefix}${formattedNum}${parsed.suffix}`;
}

export function normalizeSiteConfig(
  raw: Partial<SiteConfig>,
  defaults: SiteConfig
): SiteConfig {
  return {
    ...defaults,
    ...raw,
    animLoadingEffect: isValidLoadingEffect(String(raw.animLoadingEffect || ''))
      ? (raw.animLoadingEffect as LoadingEffect)
      : defaults.animLoadingEffect,
    animEntranceEffect: isValidEntranceEffect(String(raw.animEntranceEffect || ''))
      ? (raw.animEntranceEffect as EntranceEffect)
      : defaults.animEntranceEffect,
    animHeroImageEffect: isValidHeroImageEffect(String(raw.animHeroImageEffect || ''))
      ? (raw.animHeroImageEffect as HeroImageEffect)
      : defaults.animHeroImageEffect,
    animSpeed: isValidAnimationSpeed(String(raw.animSpeed || ''))
      ? (raw.animSpeed as AnimationSpeed)
      : defaults.animSpeed,
    animStaggerEnabled:
      typeof raw.animStaggerEnabled === 'boolean'
        ? raw.animStaggerEnabled
        : defaults.animStaggerEnabled,
    animScrollTriggerEnabled:
      typeof raw.animScrollTriggerEnabled === 'boolean'
        ? raw.animScrollTriggerEnabled
        : defaults.animScrollTriggerEnabled,
    animCounterEnabled:
      typeof raw.animCounterEnabled === 'boolean'
        ? raw.animCounterEnabled
        : defaults.animCounterEnabled,
    animHoverLiftEnabled:
      typeof raw.animHoverLiftEnabled === 'boolean'
        ? raw.animHoverLiftEnabled
        : defaults.animHoverLiftEnabled,
    animScrollProgressEnabled:
      typeof raw.animScrollProgressEnabled === 'boolean'
        ? raw.animScrollProgressEnabled
        : defaults.animScrollProgressEnabled,
    bgStyle: isValidBackgroundStyle(String(raw.bgStyle || ''))
      ? (raw.bgStyle as BackgroundStyle)
      : defaults.bgStyle,
    bgPreset:
      typeof raw.bgPreset === 'string' && raw.bgPreset.trim()
        ? raw.bgPreset.trim().slice(0, 40)
        : defaults.bgPreset,
    bgImageUrl:
      typeof raw.bgImageUrl === 'string' ? raw.bgImageUrl.trim().slice(0, 500) : defaults.bgImageUrl,
    bgImageOpacity:
      typeof raw.bgImageOpacity === 'number' && Number.isFinite(raw.bgImageOpacity)
        ? Math.max(0, Math.min(90, Math.round(raw.bgImageOpacity)))
        : defaults.bgImageOpacity,
    bgAnimated:
      typeof raw.bgAnimated === 'boolean' ? raw.bgAnimated : defaults.bgAnimated,
    bgColorFrom: /^#[0-9a-fA-F]{6}$/.test(String(raw.bgColorFrom || ''))
      ? String(raw.bgColorFrom)
      : defaults.bgColorFrom,
    bgColorTo: /^#[0-9a-fA-F]{6}$/.test(String(raw.bgColorTo || ''))
      ? String(raw.bgColorTo)
      : defaults.bgColorTo,
    bgColorAccent:
      raw.bgColorAccent === ''
        ? ''
        : /^#[0-9a-fA-F]{6}$/.test(String(raw.bgColorAccent || ''))
          ? String(raw.bgColorAccent)
          : defaults.bgColorAccent,
    bgGradientAngle:
      typeof raw.bgGradientAngle === 'number' && Number.isFinite(raw.bgGradientAngle)
        ? ((Math.round(raw.bgGradientAngle) % 360) + 360) % 360
        : defaults.bgGradientAngle,
    teachersLayout: isValidTeachersLayout(String(raw.teachersLayout || ''))
      ? (raw.teachersLayout as TeachersLayout)
      : defaults.teachersLayout,
    majorsLayout: isValidCardLayout(String(raw.majorsLayout || ''))
      ? (raw.majorsLayout as CardLayout)
      : defaults.majorsLayout,
    newsLayout: isValidCardLayout(String(raw.newsLayout || ''))
      ? (raw.newsLayout as CardLayout)
      : defaults.newsLayout,
    videosLayout: isValidCardLayout(String(raw.videosLayout || ''))
      ? (raw.videosLayout as CardLayout)
      : defaults.videosLayout,
    activitiesLayout: isValidCardLayout(String(raw.activitiesLayout || ''))
      ? (raw.activitiesLayout as CardLayout)
      : defaults.activitiesLayout,
    heroSlides: Array.isArray(raw.heroSlides)
      ? raw.heroSlides.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 10)
      : defaults.heroSlides,
    heroAutoplay: typeof raw.heroAutoplay === 'boolean' ? raw.heroAutoplay : defaults.heroAutoplay,
    heroInterval:
      typeof raw.heroInterval === 'number' && Number.isFinite(raw.heroInterval)
        ? Math.max(2, Math.min(30, Math.round(raw.heroInterval)))
        : defaults.heroInterval,
    heroShowArrows: typeof raw.heroShowArrows === 'boolean' ? raw.heroShowArrows : defaults.heroShowArrows,
    heroShowDots: typeof raw.heroShowDots === 'boolean' ? raw.heroShowDots : defaults.heroShowDots,
    heroTransition: ['fade', 'slide', 'zoom', 'flip', 'blur', 'kenburns'].includes(String(raw.heroTransition || ''))
      ? (raw.heroTransition as SiteConfig['heroTransition'])
      : defaults.heroTransition,
  };
}
