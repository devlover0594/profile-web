import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { LayoutStyle, NewsArticle, SiteConfig } from '../../types/school';
import { SmartImage } from '../common/SmartImage';
import { AnimatedStatValue, RevealBlock, StaggerCard } from './MotionPrimitives';

interface HeroSectionProps {
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
  headlineNews?: NewsArticle;
  onOpenPpdb: () => void;
  onSelectNews: (article: NewsArticle) => void;
}

export function HeroSection({
  config,
  theme,
  layoutStyle,
  headlineNews,
  onOpenPpdb,
  onSelectNews,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion || theme.id !== 'parallax' ? ['0%', '0%'] : ['0%', '18%']
  );

  // Special Bento Grid Hero showcase when themeConcept === 'bento'
  if (theme.id === 'bento') {
    return (
      <section id="top" ref={containerRef} className="pt-8 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <RevealBlock
              config={config}
              index={0}
              immediatelyVisible
              className={`lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between ${theme.cardClass}`}
            >
              <div>
                <p className={`text-xs font-medium mb-4 ${theme.textMuted}`}>
                  NPSN {config.npsn} · {config.accreditation} · Berdiri {config.foundedYear}
                </p>
                <h1
                  className={`text-3xl sm:text-5xl font-bold leading-[1.1] mb-5 text-balance ${theme.headingFontClass}`}
                >
                  {config.heroTitle}
                </h1>
                <p className={`text-base sm:text-lg leading-relaxed max-w-2xl ${theme.textMuted}`}>
                  {config.heroSubtitle}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenPpdb}
                  className={`px-5 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${theme.buttonPrimaryClass}`}
                >
                  <span>Daftar & Konsultasi PPDB</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#sec-majors"
                  className={`px-5 py-3 text-sm font-medium inline-flex items-center cursor-pointer ${theme.buttonSecondaryClass}`}
                >
                  Jelajahi Kejuruan
                </a>
              </div>
            </RevealBlock>

            <div className="lg:col-span-5 grid grid-cols-2 gap-5">
              <StaggerCard
                config={config}
                index={1}
                immediatelyVisible
                className={`col-span-2 overflow-hidden relative min-h-[240px] ${theme.cardClass}`}
              >
                <SmartImage
                  src={config.heroImageUrl}
                  alt={config.schoolName}
                  imageEffect={config.animHeroImageEffect}
                  isHero
                  className="w-full h-full object-cover min-h-[240px]"
                />
                <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5 pointer-events-none">
                  <p className="text-white text-sm font-medium">
                    {config.tagline}
                  </p>
                </div>
              </StaggerCard>

              <StaggerCard
                config={config}
                index={2}
                immediatelyVisible
                className={`p-5 flex flex-col justify-between ${theme.cardAltClass}`}
              >
                <span className={`text-xs ${theme.textMuted}`}>Serapan Lulusan</span>
                <p className="text-3xl font-bold tabular-nums mt-2">
                  <AnimatedStatValue
                    value={config.statEmployment}
                    enabled={config.animCounterEnabled}
                    speed={config.animSpeed}
                  />
                </p>
                <span className={`text-xs mt-1 ${theme.textMuted}`}>Bekerja & Wirausaha</span>
              </StaggerCard>

              <StaggerCard
                config={config}
                index={3}
                immediatelyVisible
                className={`p-5 flex flex-col justify-between ${theme.cardClass}`}
              >
                <span className={`text-xs ${theme.textMuted}`}>Mitra Industri</span>
                <p className="text-3xl font-bold tabular-nums mt-2">
                  <AnimatedStatValue
                    value={config.statPartners}
                    enabled={config.animCounterEnabled}
                    speed={config.animSpeed}
                  />
                </p>
                <span className={`text-xs mt-1 ${theme.textMuted}`}>Praktik & Penyerapan</span>
              </StaggerCard>
            </div>
          </div>

          {headlineNews && (
            <RevealBlock
              config={config}
              index={4}
              immediatelyVisible
              className={`mt-5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${theme.cardClass}`}
            >
              <div className="min-w-0">
                <p className={`text-xs font-semibold ${theme.textMuted}`}>
                  Headline Kampus · {headlineNews.publishedDate}
                </p>
                <p className="text-sm sm:text-base font-semibold truncate mt-0.5">
                  {headlineNews.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectNews(headlineNews)}
                className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${theme.buttonSecondaryClass}`}
              >
                Baca Headline
              </button>
            </RevealBlock>
          )}
        </div>
      </section>
    );
  }

  // Split Screen Layout
  if (layoutStyle === 'split-screen') {
    return (
      <section id="top" ref={containerRef} className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <RevealBlock
              config={config}
              index={0}
              immediatelyVisible
              className={`p-7 sm:p-12 flex flex-col justify-between ${theme.cardClass}`}
            >
              <div>
                {theme.id === 'retro-y2k' && (
                  <div className="mb-5 pb-2 border-b-2 border-[#1E293B] flex items-center justify-between text-xs font-mono-tabular">
                    <span>PROFIL_RESMI_SEKOLAH</span>
                    <span>TA 2026/2027</span>
                  </div>
                )}
                <p className={`text-xs sm:text-sm font-medium mb-4 ${theme.textMuted}`}>
                  NPSN {config.npsn} · {config.accreditation} · Sejak {config.foundedYear}
                </p>
                <h1
                  className={`text-3xl sm:text-5xl font-bold leading-[1.12] mb-5 text-balance ${theme.headingFontClass}`}
                >
                  {config.heroTitle}
                </h1>
                <p className={`text-base sm:text-lg leading-relaxed ${theme.textMuted}`}>
                  {config.heroSubtitle}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-current/10 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenPpdb}
                  className={`px-5 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${theme.buttonPrimaryClass}`}
                >
                  <span>Daftar & Konsultasi PPDB</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#sec-majors"
                  className={`px-5 py-3 text-sm font-medium inline-flex items-center cursor-pointer ${theme.buttonSecondaryClass}`}
                >
                  Lihat Kejuruan
                </a>
              </div>
            </RevealBlock>

            <RevealBlock
              config={config}
              index={1}
              immediatelyVisible
              className={`overflow-hidden relative min-h-[340px] lg:min-h-[480px] ${theme.cardClass}`}
            >
              <motion.div style={{ y: parallaxY }} className="w-full h-full">
                <SmartImage
                  src={config.heroImageUrl}
                  alt={config.schoolName}
                  imageEffect={config.animHeroImageEffect}
                  isHero
                  className="w-full h-full lg:h-full object-cover min-h-[340px]"
                />
              </motion.div>
              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 pointer-events-none">
                <p className="text-white text-sm font-medium">{config.ppdbStatus}</p>
              </div>
            </RevealBlock>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[
              { label: 'Siswa Aktif', val: config.statStudents },
              { label: 'Serapan Industri', val: config.statEmployment },
              { label: 'Mitra DUDI', val: config.statPartners },
              { label: 'Konsentrasi Keahlian', val: config.statMajorsCount },
            ].map((item, idx) => (
              <StaggerCard
                key={item.label}
                config={config}
                index={idx}
                immediatelyVisible
                className={`p-5 ${theme.cardClass}`}
              >
                <p className={`text-xs ${theme.textMuted}`}>{item.label}</p>
                <p className="text-2xl font-bold tabular-nums mt-1">
                  <AnimatedStatValue
                    value={item.val}
                    enabled={config.animCounterEnabled}
                    speed={config.animSpeed}
                  />
                </p>
              </StaggerCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Asymmetrical Layout Hero
  if (layoutStyle === 'asymmetrical') {
    return (
      <section id="top" ref={containerRef} className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <RevealBlock config={config} index={0} immediatelyVisible className="lg:col-span-8">
              <p className={`text-xs font-medium mb-3 ${theme.textMuted}`}>
                {config.schoolName} · NPSN {config.npsn} · {config.accreditation}
              </p>
              <h1
                className={`text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-balance ${theme.headingFontClass}`}
              >
                {config.heroTitle}
              </h1>
            </RevealBlock>
            <RevealBlock config={config} index={1} immediatelyVisible className="lg:col-span-4 space-y-4">
              <p className={`text-sm sm:text-base leading-relaxed ${theme.textMuted}`}>
                {config.heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenPpdb}
                  className={`px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${theme.buttonPrimaryClass}`}
                >
                  <span>Info PPDB</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#sec-news"
                  className={`px-5 py-2.5 text-sm font-medium cursor-pointer ${theme.buttonSecondaryClass}`}
                >
                  Berita Terkini
                </a>
              </div>
            </RevealBlock>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-stretch">
            <RevealBlock
              config={config}
              index={2}
              immediatelyVisible
              className={`lg:col-span-9 overflow-hidden relative min-h-[320px] sm:min-h-[440px] ${theme.cardClass}`}
            >
              <motion.div style={{ y: parallaxY }} className="w-full h-full">
                <SmartImage
                  src={config.heroImageUrl}
                  alt={config.schoolName}
                  imageEffect={config.animHeroImageEffect}
                  isHero
                  className="w-full h-[360px] sm:h-[460px] object-cover"
                />
              </motion.div>
            </RevealBlock>
            <StaggerCard
              config={config}
              index={3}
              immediatelyVisible
              className={`lg:col-span-3 p-6 flex flex-col justify-between ${theme.cardAltClass}`}
            >
              <div>
                <p className={`text-xs font-semibold mb-2 ${theme.textMuted}`}>
                  Fokus Utama Kampus
                </p>
                <p className="text-sm leading-relaxed">{config.tagline}</p>
              </div>
              {headlineNews && (
                <div className="mt-6 pt-5 border-t border-current/15">
                  <p className={`text-xs mb-1.5 ${theme.textMuted}`}>
                    Headline · {headlineNews.publishedDate}
                  </p>
                  <p className="text-sm font-semibold leading-snug mb-3">
                    {headlineNews.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectNews(headlineNews)}
                    className="text-xs font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Baca selengkapnya
                  </button>
                </div>
              )}
            </StaggerCard>
          </div>
        </div>
      </section>
    );
  }

  // Default: Hero / Featured Image
  return (
    <section id="top" ref={containerRef} className="pb-12">
      <div className="relative overflow-hidden min-h-[460px] sm:min-h-[540px] flex items-end">
        <motion.div
          style={{ y: parallaxY }}
          className="absolute inset-0 -top-12 -bottom-12 pointer-events-none"
        >
          <SmartImage
            src={config.heroImageUrl}
            alt={config.schoolName}
            imageEffect={config.animHeroImageEffect}
            isHero
            className="w-full h-full object-cover"
          />
        </motion.div>
        <div
          className="absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/50 to-black/25 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <RevealBlock config={config} index={0} immediatelyVisible className="max-w-3xl text-white">
            <p className="text-xs sm:text-sm font-medium text-white/85 mb-3">
              NPSN {config.npsn} · {config.accreditation} · Didirikan {config.foundedYear}
            </p>
            <h1
              className={`text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] mb-4 text-balance ${theme.headingFontClass}`}
            >
              {config.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl mb-7">
              {config.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenPpdb}
                className={`px-5 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${theme.buttonPrimaryClass}`}
              >
                <span>Daftar & Konsultasi PPDB</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#sec-majors"
                className="px-5 py-3 text-sm font-medium bg-white/15 hover:bg-white/25 text-white border border-white/35 rounded-lg backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                Jelajahi Program Kejuruan
              </a>
            </div>
          </RevealBlock>
        </div>
      </div>

      {/* Claim-to-proof operational & KPI strip directly below Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Peserta Didik Aktif', val: config.statStudents },
            { label: 'Tingkat Serapan Industri', val: config.statEmployment },
            { label: 'Mitra DUDI Terdaftar', val: config.statPartners },
            { label: 'Konsentrasi Keahlian', val: config.statMajorsCount },
          ].map((stat, idx) => (
            <StaggerCard
              key={stat.label}
              config={config}
              index={idx}
              immediatelyVisible
              className={`p-5 ${theme.cardClass}`}
            >
              <p className={`text-xs ${theme.textMuted}`}>{stat.label}</p>
              <p className="text-2xl sm:text-3xl font-bold tabular-nums mt-1">
                <AnimatedStatValue
                  value={stat.val}
                  enabled={config.animCounterEnabled}
                  speed={config.animSpeed}
                />
              </p>
            </StaggerCard>
          ))}
        </div>

        {headlineNews && (
          <RevealBlock
            config={config}
            index={4}
            immediatelyVisible
            className={`mt-4 p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${theme.cardAltClass}`}
          >
            <div className="min-w-0">
              <p className={`text-xs font-semibold ${theme.textMuted}`}>
                Headline Utama · {headlineNews.category} · {headlineNews.publishedDate}
              </p>
              <p className="text-sm sm:text-base font-semibold truncate mt-0.5">
                {headlineNews.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectNews(headlineNews)}
              className={`px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${theme.buttonSecondaryClass}`}
            >
              Baca Berita
            </button>
          </RevealBlock>
        )}
      </div>
    </section>
  );
}
