import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ThemeConceptMeta } from '../../config/themes';
import { AnimationSpeed, SiteConfig } from '../../types/school';
import {
  formatAnimatedStat,
  getEntranceVariants,
  getSpeedTiming,
  getStaggerDelay,
  parseStatTarget,
} from '../../utils/animationHelpers';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ScrollProgressBar({
  enabled,
  theme,
}: {
  enabled: boolean;
  theme: ThemeConceptMeta;
}) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  if (!enabled || reduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress-bar"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left pointer-events-none"
      style={{
        scaleX,
        backgroundColor: theme.swatchAccent,
      }}
    />
  );
}

interface RevealBlockProps {
  children: ReactNode;
  config: SiteConfig;
  className?: string;
  index?: number;
  immediatelyVisible?: boolean;
}

export function RevealBlock({
  children,
  config,
  className = '',
  index = 0,
  immediatelyVisible = false,
}: RevealBlockProps) {
  const reduceMotion = useReducedMotion();
  const effect = config.animEntranceEffect;

  if (effect === 'none') {
    return <div className={className}>{children}</div>;
  }

  // Under OS "reduce motion", keep a gentle opacity fade (no movement) so the
  // reveal effect is still visible instead of rendering fully static content.
  const variants = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : getEntranceVariants(effect, false);
  const { duration } = getSpeedTiming(config.animSpeed);
  const delay = getStaggerDelay(index, config.animStaggerEnabled, config.animSpeed);

  if (immediatelyVisible || !config.animScrollTriggerEnabled) {
    return (
      <motion.div
        initial={variants.initial}
        animate={variants.animate}
        transition={{ duration, delay, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={variants.initial}
      whileInView={variants.animate}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerCardProps {
  children: ReactNode;
  config: SiteConfig;
  index: number;
  className?: string;
  immediatelyVisible?: boolean;
}

export function StaggerCard({
  children,
  config,
  index,
  className = '',
  immediatelyVisible = false,
}: StaggerCardProps) {
  const reduceMotion = useReducedMotion();
  const effect = config.animEntranceEffect;
  const hoverLift =
    config.animHoverLiftEnabled && !reduceMotion && config.themeConcept !== 'neo-brutalism';

  if (effect === 'none' && !hoverLift) {
    return <div className={className}>{children}</div>;
  }

  // Under OS "reduce motion", fall back to an opacity-only fade so card reveal
  // effects stay visible while avoiding large movement.
  const variants =
    effect === 'none'
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : reduceMotion
        ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
        : getEntranceVariants(effect, false);
  const { duration } = getSpeedTiming(config.animSpeed);
  const delay = getStaggerDelay(index, config.animStaggerEnabled, config.animSpeed);

  const hoverProps = hoverLift
    ? {
        whileHover: { y: -4 },
        transition: { duration, delay, ease: EASE_OUT_EXPO },
      }
    : {
        transition: { duration, delay, ease: EASE_OUT_EXPO },
      };

  if (immediatelyVisible || !config.animScrollTriggerEnabled) {
    return (
      <motion.div
        initial={variants.initial}
        animate={variants.animate}
        {...hoverProps}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={variants.initial}
      whileInView={variants.animate}
      viewport={{ once: true, amount: 0.06 }}
      {...hoverProps}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedStatValue({
  value,
  enabled,
  speed,
}: {
  value: string;
  enabled: boolean;
  speed: AnimationSpeed;
}) {
  const reduceMotion = useReducedMotion();
  const parsed = parseStatTarget(value);
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement | null>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    hasAnimatedRef.current = false;
    setDisplay(value);
  }, [value, enabled]);

  useEffect(() => {
    if (!enabled || reduceMotion || !parsed.hasNumber) {
      setDisplay(value);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    const totalMs = speed === 'cepat' ? 500 : speed === 'lambat' ? 1100 : 780;
    let rafId = 0;

    const runCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / totalMs);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(formatAnimatedStat(eased, parsed, value));
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runCount();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [enabled, reduceMotion, value, speed, parsed.hasNumber, parsed.numericValue]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}
