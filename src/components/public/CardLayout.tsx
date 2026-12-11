import { ReactNode, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { CardLayout as CardLayoutType, SiteConfig } from '../../types/school';
import { getSpeedTiming } from '../../utils/animationHelpers';
import { SmartImage } from '../common/SmartImage';
import { StaggerCard } from './MotionPrimitives';

export interface CardLayoutCard {
  id: string;
  image: string;
  imageAlt: string;
  badge?: ReactNode;
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  detail?: ReactNode;
}

interface CardLayoutProps {
  cards: CardLayoutCard[];
  layout: CardLayoutType;
  config: SiteConfig;
  theme: ThemeConceptMeta;
  onSelect?: (id: string) => void;
  aspectClass?: string;
  lgCols?: 3 | 4;
  actionLabel?: string;
}

export function CardLayout({
  cards,
  layout,
  config,
  theme,
  onSelect,
  aspectClass = 'aspect-[4/3]',
  lgCols = 4,
  actionLabel = 'Detail',
}: CardLayoutProps) {
  if (cards.length === 0) {
    return (
      <div className={`p-8 text-center ${theme.cardClass}`}>
        <p className={`text-sm ${theme.textMuted}`}>Belum ada data untuk ditampilkan.</p>
      </div>
    );
  }
  switch (layout) {
    case 'list':
      return <ListLayout cards={cards} config={config} theme={theme} onSelect={onSelect} aspectClass={aspectClass} />;
    case 'carousel':
      return <CarouselLayout cards={cards} config={config} theme={theme} onSelect={onSelect} aspectClass={aspectClass} actionLabel={actionLabel} />;
    case 'coverflow':
      return <CoverflowLayout cards={cards} config={config} theme={theme} onSelect={onSelect} aspectClass={aspectClass} actionLabel={actionLabel} />;
    case 'spotlight':
      return <SpotlightLayout cards={cards} config={config} theme={theme} onSelect={onSelect} aspectClass={aspectClass} actionLabel={actionLabel} />;
    case 'grid':
    default:
      return <GridLayout cards={cards} config={config} theme={theme} onSelect={onSelect} aspectClass={aspectClass} lgCols={lgCols} actionLabel={actionLabel} />;
  }
}

function CardBody({ card, theme, actionLabel, onSelect }: { card: CardLayoutCard; theme: ThemeConceptMeta; actionLabel: string; onSelect?: (id: string) => void }) {
  return (
    <div className="p-4 sm:p-5 flex-1 flex flex-col">
      {card.badge}
      <h3 className={`text-sm sm:text-base font-bold leading-snug mt-2 ${theme.headingFontClass}`}>{card.title}</h3>
      {card.subtitle && <p className={`text-sm mt-1 ${theme.textMuted}`}>{card.subtitle}</p>}
      {card.meta && <div className={`text-xs mt-1.5 ${theme.textMuted}`}>{card.meta}</div>}
      {onSelect && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onSelect(card.id); }}
          className="mt-3 self-start text-sm font-semibold underline underline-offset-4 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/* -------------------------------- GRID -------------------------------- */
function GridLayout({ cards, config, theme, onSelect, aspectClass, lgCols, actionLabel }: { cards: CardLayoutCard[]; config: SiteConfig; theme: ThemeConceptMeta; onSelect?: (id: string) => void; aspectClass: string; lgCols: 3 | 4; actionLabel: string }) {
  const cols = lgCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4';
  return (
    <div className={`grid grid-cols-2 md:grid-cols-3 ${cols} gap-5 sm:gap-6`}>
      {cards.map((card, idx) => (
        <StaggerCard
          key={card.id}
          config={config}
          index={idx}
          className={`overflow-hidden flex flex-col ${onSelect ? 'cursor-pointer' : ''} ${theme.cardClass}`}
        >
          <div onClick={onSelect ? () => onSelect(card.id) : undefined} className={onSelect ? 'cursor-pointer' : undefined}>
            <div className={`${aspectClass} overflow-hidden`}>
              <SmartImage src={card.image} alt={card.imageAlt} imageEffect={config.animHeroImageEffect} fallbackLabel={card.title} className="w-full h-full object-cover" />
            </div>
            <CardBody card={card} theme={theme} actionLabel={actionLabel} onSelect={onSelect} />
          </div>
        </StaggerCard>
      ))}
    </div>
  );
}

/* -------------------------------- LIST -------------------------------- */
function ListLayout({ cards, config, theme, onSelect, aspectClass }: { cards: CardLayoutCard[]; config: SiteConfig; theme: ThemeConceptMeta; onSelect?: (id: string) => void; aspectClass: string }) {
  return (
    <div className="space-y-3">
      {cards.map((card, idx) => (
        <StaggerCard
          key={card.id}
          config={config}
          index={idx}
          className={`flex items-center gap-4 p-3 sm:p-4 ${onSelect ? 'cursor-pointer' : ''} ${theme.cardClass}`}
        >
          <div onClick={onSelect ? () => onSelect(card.id) : undefined} className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 ${onSelect ? 'cursor-pointer' : ''}`}>
            <SmartImage src={card.image} alt={card.imageAlt} imageEffect={config.animHeroImageEffect} fallbackLabel={card.title} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0 flex-1" onClick={onSelect ? () => onSelect(card.id) : undefined}>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-sm sm:text-base font-bold ${theme.headingFontClass}`}>{card.title}</h3>
              {card.badge}
            </div>
            {card.subtitle && <p className={`text-sm mt-0.5 ${theme.textMuted}`}>{card.subtitle}</p>}
            {card.meta && <div className={`text-xs mt-0.5 ${theme.textMuted}`}>{card.meta}</div>}
          </div>
        </StaggerCard>
      ))}
    </div>
  );
}

/* ------------------------------ CAROUSEL ------------------------------ */
function CarouselLayout({ cards, config, theme, onSelect, aspectClass, actionLabel }: { cards: CardLayoutCard[]; config: SiteConfig; theme: ThemeConceptMeta; onSelect?: (id: string) => void; aspectClass: string; actionLabel: string }) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: number) => railRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  return (
    <div className="relative">
      <div ref={railRef} className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar">
        {cards.map((card, idx) => (
          <div key={card.id} className="snap-start shrink-0 w-[240px] sm:w-[280px]">
            <StaggerCard config={config} index={idx} className={`overflow-hidden flex flex-col h-full ${theme.cardClass}`}>
              <div onClick={onSelect ? () => onSelect(card.id) : undefined} className={onSelect ? 'cursor-pointer' : undefined}>
                <div className={`${aspectClass} overflow-hidden`}>
                  <SmartImage src={card.image} alt={card.imageAlt} imageEffect={config.animHeroImageEffect} fallbackLabel={card.title} className="w-full h-full object-cover" />
                </div>
                <CardBody card={card} theme={theme} actionLabel={actionLabel} onSelect={onSelect} />
              </div>
            </StaggerCard>
          </div>
        ))}
      </div>
      <RailArrows theme={theme} onPrev={() => scrollBy(-1)} onNext={() => scrollBy(1)} />
    </div>
  );
}

/* ----------------------------- COVER FLOW ----------------------------- */
function CoverflowLayout({ cards, config, theme, onSelect, aspectClass, actionLabel }: { cards: CardLayoutCard[]; config: SiteConfig; theme: ThemeConceptMeta; onSelect?: (id: string) => void; aspectClass: string; actionLabel: string }) {
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const { duration } = getSpeedTiming(config.animSpeed);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const count = cards.length;
  const cardW = Math.max(200, Math.min(300, (width || 380) * 0.5));
  const spacing = cardW * (reduce ? 0.72 : 0.64);
  const go = (dir: number) => setActive((a) => (a + dir + count) % count);
  useEffect(() => { setActive((a) => Math.min(a, count - 1)); }, [count]);

  return (
    <div className="relative">
      <div ref={wrapRef} className="relative overflow-hidden" style={{ perspective: '1600px', height: cardW * 1.05 + 150 }}>
        {cards.map((card, i) => {
          const offset = i - active;
          if (Math.abs(offset) > 2) return null;
          const abs = Math.abs(offset);
          return (
            <motion.div
              key={card.id}
              className="absolute left-1/2 top-0 origin-center"
              style={{ width: cardW, zIndex: 20 - abs }}
              initial={false}
              animate={{
                x: offset * spacing - cardW / 2,
                scale: 1 - abs * (reduce ? 0.08 : 0.16),
                rotateY: reduce ? offset * -6 : offset * -22,
                opacity: abs === 0 ? 1 : abs === 1 ? 0.85 : 0.4,
              }}
              transition={{ duration: reduce ? duration * 0.6 : duration, ease: [0.16, 1, 0.3, 1] }}
            >
              <div
                role={onSelect ? 'button' : undefined}
                tabIndex={onSelect ? 0 : undefined}
                onClick={() => (abs === 0 ? onSelect?.(card.id) : setActive(i))}
                onKeyDown={(e) => { if (e.key === 'Enter' && abs === 0) onSelect?.(card.id); }}
                className={`overflow-hidden ${theme.cardClass} ${abs === 0 ? 'ring-2 ring-blue-600/40 cursor-pointer' : 'shadow-lg cursor-pointer'}`}
              >
                <div className={`${aspectClass} overflow-hidden`}>
                  <SmartImage src={card.image} alt={card.imageAlt} imageEffect={config.animHeroImageEffect} fallbackLabel={card.title} className="w-full h-full object-cover" />
                </div>
                <CardBody card={card} theme={theme} actionLabel={actionLabel} onSelect={onSelect} />
              </div>
            </motion.div>
          );
        })}
      </div>
      <RailArrows theme={theme} onPrev={() => go(-1)} onNext={() => go(1)} />
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {cards.map((c, i) => (
          <button key={c.id} type="button" aria-label={`Ke ${c.title}`} onClick={() => setActive(i)} className={`h-1.5 rounded-full transition-all ${i === active ? 'w-6 bg-blue-600' : 'w-1.5 bg-slate-300 dark:bg-slate-600'}`} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ SPOTLIGHT ----------------------------- */
function SpotlightLayout({ cards, config, theme, onSelect, aspectClass, actionLabel }: { cards: CardLayoutCard[]; config: SiteConfig; theme: ThemeConceptMeta; onSelect?: (id: string) => void; aspectClass: string; actionLabel: string }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const { duration } = getSpeedTiming(config.animSpeed);
  useEffect(() => { if (active >= cards.length) setActive(Math.max(0, cards.length - 1)); }, [active, cards.length]);
  const card = cards[Math.min(active, cards.length - 1)];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={card.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reduce ? duration * 0.6 : duration, ease: [0.16, 1, 0.3, 1] }}
            className={`overflow-hidden ${theme.cardClass}`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <div className={`${aspectClass} sm:aspect-auto overflow-hidden`}>
                <SmartImage src={card.image} alt={card.imageAlt} imageEffect={config.animHeroImageEffect} fallbackLabel={card.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-center">
                {card.badge}
                <h3 className={`text-xl sm:text-2xl font-bold mt-3 leading-snug ${theme.headingFontClass}`}>{card.title}</h3>
                {card.subtitle && <p className={`text-base mt-1 ${theme.textMuted}`}>{card.subtitle}</p>}
                {card.meta && <div className={`text-sm mt-2 ${theme.textMuted}`}>{card.meta}</div>}
                {card.detail && <div className="mt-4 text-sm leading-relaxed">{card.detail}</div>}
                {onSelect && (
                  <button type="button" onClick={() => onSelect(card.id)} className={`mt-5 self-start px-4 py-2 text-sm font-semibold cursor-pointer ${theme.buttonPrimaryClass}`}>
                    {actionLabel}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="lg:col-span-5">
        <p className={`text-xs font-semibold uppercase tracking-wider mb-3 ${theme.textMuted}`}>Pilih untuk melihat</p>
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2 max-h-[340px] overflow-y-auto pr-1">
          {cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Lihat ${c.title}`}
              aria-pressed={i === active}
              className={`rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${i === active ? 'border-blue-600 ring-2 ring-blue-600/30' : 'border-transparent opacity-75 hover:opacity-100'}`}
            >
              <div className="aspect-square">
                <SmartImage src={c.image} alt={c.imageAlt} className="w-full h-full object-cover" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RailArrows({ theme, onPrev, onNext }: { theme: ThemeConceptMeta; onPrev: () => void; onNext: () => void }) {
  return (
    <>
      <button type="button" aria-label="Sebelumnya" onClick={onPrev} className={`absolute left-0 top-1/2 z-30 p-2.5 rounded-full shadow-md cursor-pointer ${theme.buttonSecondaryClass}`} style={{ transform: 'translate(-40%, -50%)' }}>
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      <button type="button" aria-label="Berikutnya" onClick={onNext} className={`absolute right-0 top-1/2 z-30 p-2.5 rounded-full shadow-md cursor-pointer ${theme.buttonSecondaryClass}`} style={{ transform: 'translate(40%, -50%)' }}>
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </>
  );
}
