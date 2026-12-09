import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, SiteConfig, VideoItem } from '../../types/school';
import { SmartImage } from '../common/SmartImage';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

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
  layoutStyle,
  onSelectVideo,
}: VideosSectionProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const sorted = [...videos].sort((a, b) => a.order - b.order);

  const scrollRail = (direction: 'prev' | 'next') => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: direction === 'next' ? 380 : -380,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="sec-videos"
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
              Dokumentasi Visual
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

          {layoutStyle === 'horizontal-infinite' && sorted.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Geser galeri video ke kiri"
                onClick={() => scrollRail('prev')}
                className={`p-2.5 cursor-pointer ${theme.buttonSecondaryClass}`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Geser galeri video ke kanan"
                onClick={() => scrollRail('next')}
                className={`p-2.5 cursor-pointer ${theme.buttonSecondaryClass}`}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </RevealBlock>

        {sorted.length === 0 ? (
          <div className={`p-8 text-center ${theme.cardClass}`}>
            <p className={`text-sm ${theme.textMuted}`}>
              Belum ada dokumentasi video yang ditambahkan.
            </p>
          </div>
        ) : (
          <div
            ref={railRef}
            className={
              layoutStyle === 'horizontal-infinite'
                ? 'flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar'
                : 'grid grid-cols-1 md:grid-cols-3 gap-6'
            }
          >
            {sorted.map((video, idx) => (
              <StaggerCard
                key={video.id}
                config={config}
                index={idx}
                className={`overflow-hidden flex flex-col justify-between ${
                  layoutStyle === 'horizontal-infinite'
                    ? 'snap-start shrink-0 w-[300px] sm:w-[370px]'
                    : ''
                } ${theme.cardClass}`}
              >
                <div>
                  <div className="relative aspect-video overflow-hidden">
                    <SmartImage
                      src={video.thumbnailUrl}
                      alt={video.title}
                      imageEffect={config.animHeroImageEffect}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-center justify-center">
                      <button
                        type="button"
                        aria-label={`Putar video ${video.title}`}
                        onClick={() => onSelectVideo(video)}
                        className="w-12 h-12 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className={`text-xs font-medium mb-2 ${theme.textMuted}`}>
                      {video.category} · Durasi{' '}
                      <span className="font-mono-tabular">{video.duration}</span>
                    </p>
                    <h3 className={`text-lg font-bold mb-2 ${theme.headingFontClass}`}>
                      {video.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${theme.textMuted}`}>
                      {video.description}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className={`px-4 py-2 text-xs font-semibold cursor-pointer ${theme.buttonSecondaryClass}`}
                  >
                    Tonton Video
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
