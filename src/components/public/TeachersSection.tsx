import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, GraduationCap, Users } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, SiteConfig, Teacher, TeachersLayout } from '../../types/school';
import { getSpeedTiming } from '../../utils/animationHelpers';
import { SmartImage } from '../common/SmartImage';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

interface TeachersSectionProps {
  section: HomeSection;
  teachers: Teacher[];
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
}

function RoleBadge({ teacher, theme }: { teacher: Teacher; theme: ThemeConceptMeta }) {
  return (
    <span
      className={`inline-flex items-center gap-1 self-start text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md ${
        teacher.isStaff
          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
          : 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300'
      }`}
    >
      {teacher.isStaff ? <Users className="w-3 h-3" aria-hidden="true" /> : <GraduationCap className="w-3 h-3" aria-hidden="true" />}
      {teacher.isStaff ? 'Staf' : 'Guru'}
    </span>
  );
}

export function TeachersSection({ section, teachers, config, theme }: TeachersSectionProps) {
  const sorted = [...teachers].sort((a, b) => a.order - b.order);
  const layout: TeachersLayout = config.teachersLayout || 'grid';

  return (
    <section
      id="sec-teachers"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock
          config={config}
          index={0}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div className="max-w-2xl">
            <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
              Tenaga Pendidik & Kependidikan
            </p>
            <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>
              {section.title}
            </h2>
            {section.subtitle && (
              <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>{section.subtitle}</p>
            )}
          </div>
          <div className={`inline-flex items-center gap-2 text-sm font-medium ${theme.textMuted}`}>
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>{sorted.length} Guru & Staf</span>
          </div>
        </RevealBlock>

        {sorted.length === 0 ? (
          <div className={`p-8 text-center ${theme.cardClass}`}>
            <p className={`text-sm ${theme.textMuted}`}>Belum ada data guru dan staf yang ditambahkan.</p>
          </div>
        ) : layout === 'list' ? (
          <TeacherList sorted={sorted} theme={theme} config={config} />
        ) : layout === 'carousel' ? (
          <TeacherCarousel sorted={sorted} theme={theme} config={config} />
        ) : layout === 'coverflow' ? (
          <TeacherCoverflow sorted={sorted} theme={theme} config={config} />
        ) : layout === 'preview' ? (
          <TeacherPreview sorted={sorted} theme={theme} config={config} />
        ) : (
          <TeacherGrid sorted={sorted} theme={theme} config={config} />
        )}
      </div>
    </section>
  );
}

/* ------------------------------- GRID ---------------------------------- */
function TeacherGrid({ sorted, theme, config }: { sorted: Teacher[]; theme: ThemeConceptMeta; config: SiteConfig }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
      {sorted.map((teacher, idx) => (
        <StaggerCard key={teacher.id} config={config} index={idx} className={`overflow-hidden flex flex-col ${theme.cardClass}`}>
          <div className="aspect-[4/5] overflow-hidden">
            <SmartImage src={teacher.photoUrl} alt={teacher.name} imageEffect={config.animHeroImageEffect} fallbackLabel={teacher.name} className="w-full h-full object-cover" />
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <RoleBadge teacher={teacher} theme={theme} />
            <h3 className={`text-sm sm:text-base font-bold leading-snug mt-2 ${theme.headingFontClass}`}>{teacher.name}</h3>
            <p className={`text-sm mt-0.5 ${theme.textMuted}`}>{teacher.role}</p>
            {teacher.subject && <p className={`text-xs mt-1.5 ${theme.textMuted}`}>{teacher.subject}</p>}
          </div>
        </StaggerCard>
      ))}
    </div>
  );
}

/* ------------------------------- LIST ---------------------------------- */
function TeacherList({ sorted, theme, config }: { sorted: Teacher[]; theme: ThemeConceptMeta; config: SiteConfig }) {
  return (
    <div className="space-y-3">
      {sorted.map((teacher, idx) => (
        <StaggerCard
          key={teacher.id}
          config={config}
          index={idx}
          className={`flex items-center gap-4 p-3 sm:p-4 ${theme.cardClass}`}
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0">
            <SmartImage src={teacher.photoUrl} alt={teacher.name} imageEffect={config.animHeroImageEffect} fallbackLabel={teacher.name} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-sm sm:text-base font-bold ${theme.headingFontClass}`}>{teacher.name}</h3>
              <RoleBadge teacher={teacher} theme={theme} />
            </div>
            <p className={`text-sm mt-0.5 ${theme.textMuted}`}>{teacher.role}</p>
            {(teacher.subject || teacher.education) && (
              <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
                {[teacher.subject, teacher.education].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </StaggerCard>
      ))}
    </div>
  );
}

/* ----------------------------- CAROUSEL -------------------------------- */
function TeacherCarousel({ sorted, theme, config }: { sorted: Teacher[]; theme: ThemeConceptMeta; config: SiteConfig }) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: number) => railRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });

  return (
    <div className="relative">
      <div ref={railRef} className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar">
        {sorted.map((teacher, idx) => (
          <div key={teacher.id} className="snap-start shrink-0 w-[220px] sm:w-[260px]">
            <StaggerCard config={config} index={idx} className={`overflow-hidden flex flex-col h-full ${theme.cardClass}`}>
              <div className="aspect-[4/5] overflow-hidden">
                <SmartImage src={teacher.photoUrl} alt={teacher.name} imageEffect={config.animHeroImageEffect} fallbackLabel={teacher.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <RoleBadge teacher={teacher} theme={theme} />
                <h3 className={`text-sm font-bold leading-snug mt-2 ${theme.headingFontClass}`}>{teacher.name}</h3>
                <p className={`text-sm mt-0.5 ${theme.textMuted}`}>{teacher.role}</p>
              </div>
            </StaggerCard>
          </div>
        ))}
      </div>
      <RailButtons theme={theme} onPrev={() => scrollBy(-1)} onNext={() => scrollBy(1)} />
    </div>
  );
}

/* ---------------------------- COVER FLOW ------------------------------- */
function TeacherCoverflow({ sorted, theme, config }: { sorted: Teacher[]; theme: ThemeConceptMeta; config: SiteConfig }) {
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

  const count = sorted.length;
  const cardW = Math.max(180, Math.min(260, (width || 360) * 0.55));
  const spacing = cardW * (reduce ? 0.7 : 0.62);

  const go = (dir: number) => setActive((a) => (a + dir + count) % count);
  const clampActive = () => setActive((a) => Math.min(a, count - 1));
  useEffect(clampActive, [count]);

  return (
    <div className="relative">
      <div
        ref={wrapRef}
        className="relative overflow-hidden"
        style={{ perspective: '1600px', height: cardW * 1.5 + 96 }}
      >
        {sorted.map((teacher, i) => {
          const offset = i - active;
          if (Math.abs(offset) > 2) return null;
          const abs = Math.abs(offset);
          return (
            <motion.button
              type="button"
              key={teacher.id}
              onClick={() => setActive(i)}
              aria-label={`Tampilkan detail ${teacher.name}`}
              className="absolute left-1/2 top-0 origin-center text-left cursor-pointer"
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
              <div className={`overflow-hidden ${theme.cardClass} ${abs === 0 ? 'ring-2 ring-blue-600/40' : 'shadow-lg'}`}>
                <div className="aspect-[4/5] overflow-hidden">
                  <SmartImage src={teacher.photoUrl} alt={teacher.name} imageEffect={config.animHeroImageEffect} fallbackLabel={teacher.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <RoleBadge teacher={teacher} theme={theme} />
                  <h3 className={`text-sm font-bold leading-snug mt-2 ${theme.headingFontClass}`}>{teacher.name}</h3>
                  <p className={`text-xs mt-0.5 ${theme.textMuted}`}>{teacher.role}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
      <RailButtons theme={theme} onPrev={() => go(-1)} onNext={() => go(1)} />
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {sorted.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-label={`Ke ${t.name}`}
            onClick={() => setActive(i)}
            className={`h-1.5 rounded-full transition-all ${i === active ? 'w-6 bg-blue-600' : 'w-1.5 bg-slate-300 dark:bg-slate-600'}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- PREVIEW --------------------------------- */
function TeacherPreview({ sorted, theme, config }: { sorted: Teacher[]; theme: ThemeConceptMeta; config: SiteConfig }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const { duration } = getSpeedTiming(config.animSpeed);
  const teacher = sorted[Math.min(active, sorted.length - 1)];
  useEffect(() => {
    if (active >= sorted.length) setActive(sorted.length - 1);
  }, [active, sorted.length]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={teacher.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reduce ? duration * 0.6 : duration, ease: [0.16, 1, 0.3, 1] }}
            className={`overflow-hidden ${theme.cardClass}`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <div className="aspect-[4/5] sm:aspect-auto overflow-hidden">
                <SmartImage src={teacher.photoUrl} alt={teacher.name} imageEffect={config.animHeroImageEffect} fallbackLabel={teacher.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-center">
                <RoleBadge teacher={teacher} theme={theme} />
                <h3 className={`text-xl sm:text-2xl font-bold mt-3 leading-snug ${theme.headingFontClass}`}>{teacher.name}</h3>
                <p className={`text-base mt-1 ${theme.textMuted}`}>{teacher.role}</p>
                <dl className="mt-5 space-y-2 text-sm">
                  {teacher.subject && (
                    <div className="flex gap-2">
                      <dt className={`shrink-0 ${theme.textMuted}`}>Bidang:</dt>
                      <dd className="font-semibold">{teacher.subject}</dd>
                    </div>
                  )}
                  {teacher.education && teacher.education !== '—' && (
                    <div className="flex gap-2">
                      <dt className={`shrink-0 ${theme.textMuted}`}>Pendidikan:</dt>
                      <dd className="font-semibold">{teacher.education}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="lg:col-span-5">
        <p className={`text-xs font-semibold uppercase tracking-wider mb-3 ${theme.textMuted}`}>Pilih untuk melihat</p>
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2 max-h-[320px] overflow-y-auto pr-1">
          {sorted.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Lihat ${t.name}`}
              aria-pressed={i === active}
              className={`rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                i === active ? 'border-blue-600 ring-2 ring-blue-600/30' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <div className="aspect-square">
                <SmartImage src={t.photoUrl} alt={t.name} className="w-full h-full object-cover" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* --------------------------- shared buttons ---------------------------- */
function RailButtons({ theme, onPrev, onNext }: { theme: ThemeConceptMeta; onPrev: () => void; onNext: () => void }) {
  return (
    <>
      <button
        type="button"
        aria-label="Sebelumnya"
        onClick={onPrev}
        className={`absolute left-0 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full shadow-md cursor-pointer ${theme.buttonSecondaryClass}`}
        style={{ transform: 'translate(-40%, -50%)' }}
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Berikutnya"
        onClick={onNext}
        className={`absolute right-0 top-1/2 z-30 p-2.5 rounded-full shadow-md cursor-pointer ${theme.buttonSecondaryClass}`}
        style={{ transform: 'translate(40%, -50%)' }}
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </>
  );
}
