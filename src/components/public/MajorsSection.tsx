import { useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, Major, SiteConfig } from '../../types/school';
import { SmartImage } from '../common/SmartImage';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

interface MajorsSectionProps {
  section: HomeSection;
  majors: Major[];
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
  onSelectMajor: (major: Major) => void;
}

export function MajorsSection({
  section,
  majors,
  config,
  theme,
  layoutStyle,
  onSelectMajor,
}: MajorsSectionProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const sortedMajors = [...majors].sort((a, b) => a.order - b.order);

  const scrollRail = (direction: 'prev' | 'next') => {
    if (!railRef.current) return;
    const offset = direction === 'next' ? 380 : -380;
    railRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section
      id="sec-majors"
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
              Konsentrasi Keahlian
            </p>
            <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>
              {section.title}
            </h2>
            {section.subtitle && (
              <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>
                {section.subtitle}
              </p>
            )}
          </div>

          {layoutStyle === 'horizontal-infinite' && sortedMajors.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Geser kejuruan ke kiri"
                onClick={() => scrollRail('prev')}
                className={`p-2.5 cursor-pointer ${theme.buttonSecondaryClass}`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Geser kejuruan ke kanan"
                onClick={() => scrollRail('next')}
                className={`p-2.5 cursor-pointer ${theme.buttonSecondaryClass}`}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </RevealBlock>

        {sortedMajors.length === 0 ? (
          <div className={`p-8 text-center ${theme.cardClass}`}>
            <p className={`text-sm ${theme.textMuted}`}>
              Belum ada program kejuruan yang ditampilkan.
            </p>
          </div>
        ) : layoutStyle === 'horizontal-infinite' ? (
          <div
            ref={railRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar"
          >
            {sortedMajors.map((major, idx) => (
              <StaggerCard
                key={major.id}
                config={config}
                index={idx}
                className={`snap-start shrink-0 w-[300px] sm:w-[360px] overflow-hidden flex flex-col ${theme.cardClass}`}
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SmartImage
                    src={major.imageUrl}
                    alt={major.name}
                    imageEffect={config.animHeroImageEffect}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className={`text-xs font-medium mb-2 ${theme.textMuted}`}>
                      {major.code} · Kuota {major.quota} siswa
                    </p>
                    <h3 className={`text-lg font-bold mb-2 ${theme.headingFontClass}`}>
                      {major.name}
                    </h3>
                    <p className={`text-sm leading-relaxed ${theme.textMuted}`}>
                      {major.shortSummary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectMajor(major)}
                    className="mt-5 text-sm font-semibold inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer self-start"
                  >
                    <span>Detail Kurikulum</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </StaggerCard>
            ))}
          </div>
        ) : layoutStyle === 'split-screen' ? (
          <div className="space-y-6">
            {sortedMajors.map((major, idx) => (
              <StaggerCard
                key={major.id}
                config={config}
                index={idx}
                className={`grid grid-cols-1 lg:grid-cols-12 overflow-hidden items-stretch ${theme.cardClass}`}
              >
                <div
                  className={`lg:col-span-5 aspect-[4/3] lg:aspect-auto ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <SmartImage
                    src={major.imageUrl}
                    alt={major.name}
                    imageEffect={config.animHeroImageEffect}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className={`lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between ${
                    idx % 2 === 1 ? 'lg:order-1' : ''
                  }`}
                >
                  <div>
                    <p className={`text-xs font-medium mb-2 ${theme.textMuted}`}>
                      {major.code} · Ketua Program: {major.headOfProgram} · Kuota{' '}
                      <span className="tabular-nums">{major.quota}</span>
                    </p>
                    <h3 className={`text-2xl font-bold mb-3 ${theme.headingFontClass}`}>
                      {major.name}
                    </h3>
                    <p className={`text-base leading-relaxed mb-4 ${theme.textMuted}`}>
                      {major.shortSummary}
                    </p>
                    <p className={`text-xs ${theme.textMuted}`}>
                      Prospek Karir: {major.careerProspects}
                    </p>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => onSelectMajor(major)}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${theme.buttonSecondaryClass}`}
                    >
                      <span>Pelajari Kurikulum</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </StaggerCard>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedMajors.map((major, idx) => {
              const spanClass =
                (theme.id === 'bento' || layoutStyle === 'asymmetrical') && idx === 0
                  ? 'md:col-span-2'
                  : '';
              return (
                <StaggerCard
                  key={major.id}
                  config={config}
                  index={idx}
                  className={`overflow-hidden flex flex-col justify-between ${spanClass} ${theme.cardClass}`}
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden">
                      <SmartImage
                        src={major.imageUrl}
                        alt={major.name}
                        imageEffect={config.animHeroImageEffect}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </div>
                    <div className="p-6">
                      <p className={`text-xs font-medium mb-2 ${theme.textMuted}`}>
                        {major.code} · Kuota <span className="tabular-nums">{major.quota}</span> siswa
                      </p>
                      <h3 className={`text-lg font-bold mb-2 ${theme.headingFontClass}`}>
                        {major.name}
                      </h3>
                      <p className={`text-sm leading-relaxed ${theme.textMuted}`}>
                        {major.shortSummary}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectMajor(major)}
                      className="text-sm font-semibold inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer"
                    >
                      <span>Detail Kejuruan</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </StaggerCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
