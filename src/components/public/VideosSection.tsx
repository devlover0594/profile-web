import { Play } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, SiteConfig, VideoItem } from '../../types/school';
import { CardLayout, CardLayoutCard } from './CardLayout';
import { RevealBlock } from './MotionPrimitives';

interface VideosSectionProps {
  section: HomeSection;
  videos: VideoItem[];
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
  onSelectVideo: (video: VideoItem) => void;
}

export function VideosSection({
  section,
  videos,
  config,
  theme,
  onSelectVideo,
}: VideosSectionProps) {
  const sorted = [...videos].sort((a, b) => a.order - b.order);
  const cards: CardLayoutCard[] = sorted.map((v) => ({
    id: v.id,
    image: v.thumbnailUrl,
    imageAlt: v.title,
    badge: (
      <span className={`inline-flex self-start items-center gap-1 text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-black/5 ${theme.textMuted}`}>
        <Play className="w-3 h-3" aria-hidden="true" /> {v.category}
      </span>
    ),
    title: v.title,
    subtitle: v.description,
    meta: <>Durasi <span className="font-mono-tabular">{v.duration}</span></>,
  }));
  const byId = new Map(sorted.map((v) => [v.id, v]));

  return (
    <section
      id="sec-videos"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock config={config} index={0} className="max-w-2xl mb-10">
          <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>Dokumentasi Visual</p>
          <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>{section.title}</h2>
          {section.subtitle && <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>{section.subtitle}</p>}
        </RevealBlock>

        <CardLayout
          cards={cards}
          layout={config.videosLayout || 'grid'}
          config={config}
          theme={theme}
          onSelect={(id) => { const v = byId.get(id); if (v) onSelectVideo(v); }}
          aspectClass="aspect-video"
          lgCols={3}
          actionLabel="Tonton Video"
        />
      </div>
    </section>
  );
}
