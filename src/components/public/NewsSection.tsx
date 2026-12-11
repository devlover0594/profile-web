import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, NewsArticle, SiteConfig } from '../../types/school';
import { filterNewsArticles } from '../../utils/contentHelpers';
import { SmartImage } from '../common/SmartImage';
import { CardLayout, CardLayoutCard } from './CardLayout';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

interface NewsSectionProps {
  section: HomeSection;
  news: NewsArticle[];
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
  onSelectNews: (article: NewsArticle) => void;
}

export function NewsSection({
  section,
  news,
  config,
  theme,
  layoutStyle,
  onSelectNews,
}: NewsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(
    layoutStyle === 'horizontal-infinite' ? 3 : 12
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(news.map((n) => n.category))).filter(Boolean);
    return ['Semua', ...unique];
  }, [news]);

  const filtered = useMemo(
    () => filterNewsArticles(news, selectedCategory, searchQuery),
    [news, selectedCategory, searchQuery]
  );

  useEffect(() => {
    setVisibleCount(layoutStyle === 'horizontal-infinite' ? 3 : 12);
    setLoadingMore(false);
  }, [layoutStyle, selectedCategory, searchQuery]);

  const loadMoreNews = () => {
    if (loadingMore || visibleCount >= filtered.length) return;
    setLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 3, filtered.length));
      setLoadingMore(false);
    }, 320);
  };

  // Infinite scroll observer when horizontal-infinite layout is selected
  useEffect(() => {
    if (layoutStyle !== 'horizontal-infinite') return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreNews();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [layoutStyle, filtered.length, visibleCount, loadingMore]);

  const displayed = filtered.slice(0, visibleCount);
  const leadStory =
    displayed.find((n) => n.isHeadline) || displayed[0] || null;
  const secondaryStories = leadStory
    ? displayed.filter((n) => n.id !== leadStory.id)
    : [];

  return (
    <section
      id="sec-news"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock
          config={config}
          index={0}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-2xl">
            <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
              Kabar & Publikasi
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

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative">
              <Search
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${theme.textMuted}`}
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Cari berita sekolah"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berita..."
                className={`pl-9 pr-3 py-2 text-sm w-full sm:w-56 ${theme.inputClass}`}
              />
            </div>
          </div>
        </RevealBlock>

        {/* Interactive Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter kategori berita"
          className="flex flex-wrap items-center gap-1.5 mb-8"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? theme.buttonPrimaryClass : theme.buttonSecondaryClass
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className={`p-10 text-center ${theme.cardClass}`}>
            <p className={`text-sm ${theme.textMuted}`}>
              Tidak ada berita yang cocok dengan kata kunci atau kategori pilihan Anda.
            </p>
          </div>
        ) : config.newsLayout && config.newsLayout !== 'grid' ? (
          <CardLayout
            cards={filtered.map((a): CardLayoutCard => ({
              id: a.id,
              image: a.imageUrl,
              imageAlt: a.title,
              badge: (
                <span className={`inline-flex self-start text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-black/5 ${theme.textMuted}`}>
                  {a.category}{a.isHeadline ? ' · Headline' : ''}
                </span>
              ),
              title: a.title,
              subtitle: a.summary,
              meta: <>{a.publishedDate} · {a.readTime} · {a.author}</>,
            }))}
            layout={config.newsLayout}
            config={config}
            theme={theme}
            onSelect={(id) => { const a = filtered.find((n) => n.id === id); if (a) onSelectNews(a); }}
            aspectClass="aspect-[16/10]"
            lgCols={3}
            actionLabel="Baca Artikel"
          />
        ) : (
          <div className="space-y-8">
            {/* Tier 1: Lead Story (1.3x+ visual salience) */}
            {leadStory && (
              <StaggerCard
                config={config}
                index={0}
                className={`grid grid-cols-1 lg:grid-cols-12 overflow-hidden items-stretch ${theme.cardClass}`}
              >
                <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto min-h-[280px] overflow-hidden">
                  <SmartImage
                    src={leadStory.imageUrl}
                    alt={leadStory.title}
                    imageEffect={config.animHeroImageEffect}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between">
                  <div>
                    <p className={`text-xs font-medium mb-3 ${theme.textMuted}`}>
                      {leadStory.isHeadline ? 'Headline Utama' : leadStory.category} ·{' '}
                      {leadStory.publishedDate} · {leadStory.readTime}
                    </p>
                    <h3
                      className={`text-2xl sm:text-3xl font-bold leading-snug mb-3 text-balance ${theme.headingFontClass}`}
                    >
                      {leadStory.title}
                    </h3>
                    <p className={`text-sm sm:text-base leading-relaxed ${theme.textMuted}`}>
                      {leadStory.summary}
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-current/10 flex items-center justify-between gap-4">
                    <span className={`text-xs ${theme.textMuted}`}>
                      Oleh {leadStory.author}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectNews(leadStory)}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${theme.buttonPrimaryClass}`}
                    >
                      <span>Baca Artikel</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </StaggerCard>
            )}

            {/* Tier 2: Secondary Stories Grid */}
            {secondaryStories.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {secondaryStories.map((article, idx) => (
                  <StaggerCard
                    key={article.id}
                    config={config}
                    index={idx + 1}
                    className={`overflow-hidden flex flex-col justify-between ${theme.cardClass}`}
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden">
                        <SmartImage
                          src={article.imageUrl}
                          alt={article.title}
                          imageEffect={config.animHeroImageEffect}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                        />
                      </div>
                      <div className="p-6">
                        <p className={`text-xs font-medium mb-2 ${theme.textMuted}`}>
                          {article.category} · {article.publishedDate} · {article.readTime}
                        </p>
                        <h3
                          className={`text-lg font-bold leading-snug mb-2 ${theme.headingFontClass}`}
                        >
                          {article.title}
                        </h3>
                        <p className={`text-sm leading-relaxed line-clamp-3 ${theme.textMuted}`}>
                          {article.summary}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-2 flex items-center justify-between">
                      <span className={`text-xs ${theme.textMuted}`}>{article.author}</span>
                      <button
                        type="button"
                        onClick={() => onSelectNews(article)}
                        className="text-sm font-semibold underline underline-offset-4 cursor-pointer"
                      >
                        Selengkapnya
                      </button>
                    </div>
                  </StaggerCard>
                ))}
              </div>
            )}

            {loadingMore && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-label="Memuat berita tambahan">
                {[0, 1, 2].map((skeletonIdx) => (
                  <div key={skeletonIdx} className={`overflow-hidden ${theme.cardClass}`}>
                    <div className="aspect-[16/10] skeleton-shimmer" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-36 rounded skeleton-shimmer" />
                      <div className="h-5 w-4/5 rounded skeleton-shimmer" />
                      <div className="h-3.5 w-full rounded skeleton-shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {layoutStyle === 'horizontal-infinite' &&
              visibleCount < filtered.length && (
                <div ref={sentinelRef} className="pt-4 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={loadMoreNews}
                    className={`px-5 py-2.5 text-sm font-medium cursor-pointer ${theme.buttonSecondaryClass}`}
                  >
                    {loadingMore
                      ? 'Memuat berita berikutnya...'
                      : `Muat Berita Lainnya (${filtered.length - visibleCount} tersisa)`}
                  </button>
                </div>
              )}
          </div>
        )}
      </div>
    </section>
  );
}
