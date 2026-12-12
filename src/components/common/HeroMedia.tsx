import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroTransition, SiteConfig } from '../../types/school';
import { SmartImage } from '../common/SmartImage';

interface HeroMediaProps {
  config: SiteConfig;
  alt: string;
  roundedClass?: string;
}

function variantsFor(effect: HeroTransition, dir: number) {
  switch (effect) {
    case 'slide':
      return {
        initial: { opacity: 1, x: dir >= 0 ? '100%' : '-100%' },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 1, x: dir >= 0 ? '-100%' : '100%' },
      };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 1.18 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.9 },
      };
    case 'flip':
      return {
        initial: { opacity: 0, rotateY: dir >= 0 ? 85 : -85 },
        animate: { opacity: 1, rotateY: 0 },
        exit: { opacity: 0, rotateY: dir >= 0 ? -85 : 85 },
      };
    case 'blur':
      return {
        initial: { opacity: 0, filter: 'blur(18px)', scale: 1.04 },
        animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
        exit: { opacity: 0, filter: 'blur(18px)', scale: 0.98 },
      };
    case 'kenburns':
      return {
        initial: { opacity: 0, scale: 1.02, x: '2%' },
        animate: { opacity: 1, scale: 1.14, x: '-2%' },
        exit: { opacity: 0 },
      };
    case 'fade':
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
  }
}

/**
 * Hero banner gallery with configurable transition effect (fade / slide / zoom /
 * flip / blur), autoplay (pause on hover), arrows and dots. Falls back to a single
 * config.heroImageUrl when no slides are set. Honours prefers-reduced-motion by
 * softening to a gentle fade with shorter duration.
 */
export function HeroMedia({ config, alt, roundedClass = '' }: HeroMediaProps) {
  const reduce = useReducedMotion();
  const slides = (config.heroSlides && config.heroSlides.length
    ? config.heroSlides
    : config.heroImageUrl
      ? [config.heroImageUrl]
      : []
  ).filter(Boolean);

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setIndex((i) => (i >= slides.length ? 0 : i));
  }, [slides.length]);

  useEffect(() => {
    if (reduce || paused || slides.length <= 1 || !config.heroAutoplay) return;
    const ms = Math.max(2, config.heroInterval || 5) * 1000;
    timerRef.current = window.setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % slides.length);
    }, ms);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [reduce, paused, slides.length, config.heroAutoplay, config.heroInterval]);

  if (slides.length === 0) {
    return (
      <div className={`relative w-full h-full bg-slate-200 dark:bg-slate-800 ${roundedClass}`} aria-hidden="true" />
    );
  }

  const go = (dir: number) => {
    setDirection(dir);
    setIndex((i) => (i + dir + slides.length) % slides.length);
  };
  const to = (target: number) => {
    setDirection(target >= index ? 1 : -1);
    setIndex(target);
  };
  const multi = slides.length > 1;
  const effect: HeroTransition = reduce ? 'fade' : config.heroTransition || 'fade';
  const dur = reduce ? 0.3 : effect === 'slide' || effect === 'flip' ? 0.7 : 0.8;
  const dwell = Math.max(6, config.heroInterval || 5);
  const transitionCfg =
    effect === 'kenburns'
      ? {
          default: { duration: 0.8, ease: 'easeOut' as const },
          scale: { duration: dwell, ease: 'linear' as const },
          x: { duration: dwell, ease: 'linear' as const },
        }
      : { duration: dur, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };
  const v = variantsFor(effect, direction);

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${roundedClass}`}
      style={{ perspective: '1400px' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        <motion.div
          key={index}
          className="absolute inset-0"
          initial={v.initial}
          animate={v.animate}
          exit={v.exit}
          transition={transitionCfg}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <SmartImage
            src={slides[index]}
            alt={multi ? `${alt} — gambar ${index + 1} dari ${slides.length}` : alt}
            imageEffect={config.animHeroImageEffect}
            isHero
            className="w-full h-full object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {multi && config.heroShowArrows && (
        <>
          <button
            type="button"
            aria-label="Slide sebelumnya"
            onClick={() => go(-1)}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/35 text-white hover:bg-black/55 backdrop-blur-sm cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Slide berikutnya"
            onClick={() => go(1)}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/35 text-white hover:bg-black/55 backdrop-blur-sm cursor-pointer transition-colors"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </>
      )}

      {multi && config.heroShowDots && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ke slide ${i + 1}`}
              onClick={() => to(i)}
              className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
