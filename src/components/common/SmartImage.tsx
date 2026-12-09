import { useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { HeroImageEffect } from '../../types/school';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  imageEffect?: HeroImageEffect;
  isHero?: boolean;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  imageEffect = 'blur-up',
  isHero = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 opacity-70" aria-hidden="true" />
        <span className="text-xs font-medium max-w-[200px] leading-snug">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const activeEffect: HeroImageEffect = reduceMotion ? 'none' : imageEffect;

  const getInitialStyle = (): string => {
    if (loaded || activeEffect === 'none') {
      if (activeEffect === 'ken-burns' && isHero) {
        return 'opacity-100 blur-0 scale-100 ken-burns-active';
      }
      return 'opacity-100 blur-0 scale-100';
    }

    switch (activeEffect) {
      case 'blur-up':
        return 'opacity-30 blur-md scale-[1.04]';
      case 'zoom-reveal':
        return 'opacity-0 scale-[1.08]';
      case 'ken-burns':
        return 'opacity-0 scale-[1.04]';
      case 'crossfade':
        return 'opacity-0';
      default:
        return 'opacity-100';
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer z-0"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`relative z-10 transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${getInitialStyle()} ${className}`}
      />
    </div>
  );
}
