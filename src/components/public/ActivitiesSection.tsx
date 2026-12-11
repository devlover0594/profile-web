import { Trophy } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { ActivityItem, HomeSection, LayoutStyle, SiteConfig } from '../../types/school';
import { CardLayout, CardLayoutCard } from './CardLayout';
import { RevealBlock } from './MotionPrimitives';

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
  onSelectActivity,
}: ActivitiesSectionProps) {
  const sorted = [...activities].sort((a, b) => a.order - b.order);
  const cards: CardLayoutCard[] = sorted.map((a) => ({
    id: a.id,
    image: a.imageUrl,
    imageAlt: a.name,
    badge: (
      <span className={`inline-flex self-start items-center gap-1 text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-black/5 ${theme.textMuted}`}>
        <Trophy className="w-3 h-3" aria-hidden="true" /> {a.category}
      </span>
    ),
    title: a.name,
    subtitle: a.achievement ? `Prestasi: ${a.achievement}` : undefined,
    meta: <>{a.schedule} · Pembina: {a.advisor}</>,
  }));
  const byId = new Map(sorted.map((a) => [a.id, a]));

  return (
    <section
      id="sec-activities"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock config={config} index={0} className="max-w-2xl mb-10">
          <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>Kehidupan Kampus</p>
          <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>{section.title}</h2>
          {section.subtitle && <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>{section.subtitle}</p>}
        </RevealBlock>

        <CardLayout
          cards={cards}
          layout={config.activitiesLayout || 'grid'}
          config={config}
          theme={theme}
          onSelect={(id) => { const a = byId.get(id); if (a) onSelectActivity(a); }}
          aspectClass="aspect-[4/3]"
          lgCols={4}
          actionLabel="Detail Kegiatan"
        />
      </div>
    </section>
  );
}
