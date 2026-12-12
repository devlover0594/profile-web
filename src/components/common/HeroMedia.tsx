import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SiteConfig } from '../../types/school';
import { SmartImage } from '../common/SmartImage';

interface HeroMediaProps {
  config: SiteConfig;
  alt: string;
  roundedClass?: string;
}

/**
 * Hero banner gallery: crossfades between config.heroSlides (falls back to a
 * single config.heroImageUrl). Supports autoplay, arrows and dots. Honours
 * prefers-reduced-motion by disabling autoplay but keeping a gentle crossfade.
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
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Keep index in range if the slide list changes (e.g. admin edits).
  useEffect(() => {
    setIndex((i) => (i >= slides.length ? 0 : i));
  }, [slides.length]);

  useEffect(() => {
    if (reduce || paused || slides.length <= 1 || !config.heroAutoplay) return;
    const ms = Math.max(2, config.heroInterval || 5) * 1000;
    timerRef.current = window.setInterval(() => {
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

  const go = (dir: number) => setIndex((i) => (i + dir + slides.length) % slides.length);
  const multi = slides.length > 1;

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${roundedClass}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((url, i) => (
        <motion.div
          key={`${url}-${i}`}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === index ? 1 : 0 }}
          transition={{ duration: reduce ? 0.3 : 0.9, ease: 'easeInOut' }}
          aria-hidden={i !== index}
        >
          <SmartImage
            src={url}
            alt={multi ? `${alt} — gambar ${i + 1} dari ${slides.length}` : alt}
            imageEffect={config.animHeroImageEffect}
            isHero
            className="w-full h-full object-cover"
          />
        </motion.div>
      ))}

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
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
