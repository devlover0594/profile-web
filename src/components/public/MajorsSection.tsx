import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, Major, SiteConfig } from '../../types/school';
import { CardLayout, CardLayoutCard } from './CardLayout';
import { RevealBlock } from './MotionPrimitives';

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
  onSelectMajor,
}: MajorsSectionProps) {
  const sorted = [...majors].sort((a, b) => a.order - b.order);
  const cards: CardLayoutCard[] = sorted.map((m) => ({
    id: m.id,
    image: m.imageUrl,
    imageAlt: m.name,
    badge: (
      <span className={`inline-flex self-start text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-black/5 ${theme.textMuted}`}>
        {m.code}
      </span>
    ),
    title: m.name,
    subtitle: m.shortSummary,
    meta: <>Kuota <span className="tabular-nums font-semibold">{m.quota}</span> siswa/tahun</>,
  }));
  const byId = new Map(sorted.map((m) => [m.id, m]));

  return (
    <section
      id="sec-majors"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock config={config} index={0} className="max-w-2xl mb-10">
          <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
            Konsentrasi Keahlian
          </p>
          <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>
            {section.title}
          </h2>
          {section.subtitle && (
            <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>{section.subtitle}</p>
          )}
        </RevealBlock>

        <CardLayout
          cards={cards}
          layout={config.majorsLayout || 'grid'}
          config={config}
          theme={theme}
          onSelect={(id) => { const m = byId.get(id); if (m) onSelectMajor(m); }}
          aspectClass="aspect-[4/3]"
          lgCols={4}
          actionLabel="Detail Kejuruan"
        />
      </div>
    </section>
  );
}
