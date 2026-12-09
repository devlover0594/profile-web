import { ArrowRight } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { ActivityItem, HomeSection, LayoutStyle, SiteConfig } from '../../types/school';
import { SmartImage } from '../common/SmartImage';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

interface ActivitiesSectionProps {
  section: HomeSection;
  activities: ActivityItem[];
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
  onSelectActivity: (item: ActivityItem) => void;
}

export function ActivitiesSection({
  section,
  activities,
  config,
  theme,
  layoutStyle,
  onSelectActivity,
}: ActivitiesSectionProps) {
  const sorted = [...activities].sort((a, b) => a.order - b.order);

  return (
    <section
      id="sec-activities"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock config={config} index={0} className="max-w-2xl mb-10">
          <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
            Kehidupan Kampus
          </p>
          <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>
            {section.title}
          </h2>
          {section.subtitle && (
            <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>
              {section.subtitle}
            </p>
          )}
        </RevealBlock>

        {sorted.length === 0 ? (
          <div className={`p-8 text-center ${theme.cardClass}`}>
            <p className={`text-sm ${theme.textMuted}`}>
              Belum ada kegiatan siswa yang terdaftar.
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${
              layoutStyle === 'split-screen' ? 'lg:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-4'
            } gap-6`}
          >
            {sorted.map((item, idx) => (
              <StaggerCard
                key={item.id}
                config={config}
                index={idx}
                className={`overflow-hidden flex flex-col justify-between ${theme.cardClass}`}
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden">
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.name}
                      imageEffect={config.animHeroImageEffect}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <p className={`text-xs font-medium mb-2 ${theme.textMuted}`}>
                      {item.category} · {item.schedule}
                    </p>
                    <h3 className={`text-lg font-bold mb-2 ${theme.headingFontClass}`}>
                      {item.name}
                    </h3>
                    {item.achievement && (
                      <p className="text-xs font-semibold mb-2">
                        Capaian: {item.achievement}
                      </p>
                    )}
                    <p className={`text-xs ${theme.textMuted}`}>
                      Pembina: {item.advisor}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectActivity(item)}
                    className="text-sm font-semibold inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer"
                  >
                    <span>Detail Kegiatan</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </StaggerCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
