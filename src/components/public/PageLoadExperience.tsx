import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { LoadingEffect } from '../../types/school';

interface PageLoadExperienceProps {
  effect: LoadingEffect;
  progress: number;
  schoolName: string;
  tagline: string;
  theme: ThemeConceptMeta;
  isPreview?: boolean;
  onDismissPreview?: () => void;
}

export function PageLoadExperience({
  effect,
  progress,
  schoolName,
  tagline,
  theme,
  isPreview = false,
  onDismissPreview,
}: PageLoadExperienceProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  if (effect === 'none' && !isPreview) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Memuat ${schoolName} ${clamped}%`}
      data-testid="page-loader"
      data-loader-effect={effect}
      className={`fixed inset-0 w-screen h-dvh min-h-screen z-[100] flex flex-col ${theme.pageBg}`}
    >
      {isPreview && onDismissPreview && (
        <button
          type="button"
          onClick={onDismissPreview}
          aria-label="Tutup pratinjau efek muat"
          className="fixed top-4 right-4 z-[60] px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tutup Pratinjau</span>
        </button>
      )}

      {/* Top linear progress bar for progress-bar & skeleton modes */}
      {(effect === 'progress-bar' || effect === 'skeleton-screen') && (
        <div className="fixed top-0 left-0 right-0 h-1.5 bg-slate-200/50 z-50 overflow-hidden">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{
              width: `${clamped}%`,
              backgroundColor: theme.swatchAccent,
            }}
          />
        </div>
      )}

      {/* 1. Preloader & Loading Spinner */}
      {effect === 'preloader-spinner' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full border-4 opacity-20"
              style={{ borderColor: theme.swatchAccent }}
            />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="absolute inset-0 rounded-full border-4 border-transparent"
              style={{
                borderTopColor: theme.swatchAccent,
                borderRightColor: theme.swatchAccent,
              }}
            />
            <span className="text-sm font-bold font-mono-tabular tabular-nums">
              {clamped}%
            </span>
          </div>
          <p className={`text-xl sm:text-2xl font-bold mb-2 ${theme.headingFontClass}`}>
            {schoolName}
          </p>
          <p className={`text-xs sm:text-sm max-w-md ${theme.textMuted}`}>
            {tagline}
          </p>
        </div>
      )}

      {/* 2. Progress Bar Mode */}
      {effect === 'progress-bar' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className={`w-full max-w-md p-7 space-y-5 ${theme.cardClass}`}>
            <div className="flex items-baseline justify-between gap-4">
              <div className="min-w-0">
                <p className={`text-xs font-medium ${theme.textMuted}`}>
                  Menyiapkan Profil Sekolah
                </p>
                <p className={`text-lg font-bold truncate mt-0.5 ${theme.headingFontClass}`}>
                  {schoolName}
                </p>
              </div>
              <span className="text-2xl font-bold font-mono-tabular tabular-nums shrink-0">
                {clamped}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={clamped}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-3 rounded-full bg-slate-200/70 overflow-hidden"
            >
              <div
                className="h-full rounded-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${clamped}%`,
                  backgroundColor: theme.swatchAccent,
                }}
              />
            </div>

            <p className={`text-xs ${theme.textMuted}`}>
              Memuat data program kejuruan, berita kampus, dan galeri visual...
            </p>
          </div>
        </div>
      )}

      {/* 3. Skeleton Screen Mode */}
      {effect === 'skeleton-screen' && (
        <div className="flex-1 overflow-hidden">
          {/* Skeleton Header */}
          <div className={`h-16 border-b px-4 sm:px-6 lg:px-8 flex items-center justify-between ${theme.dividerClass}`}>
            <div className="h-5 w-44 rounded skeleton-shimmer" />
            <div className="hidden md:flex items-center gap-6">
              <div className="h-3.5 w-14 rounded skeleton-shimmer" />
              <div className="h-3.5 w-16 rounded skeleton-shimmer" />
              <div className="h-3.5 w-14 rounded skeleton-shimmer" />
              <div className="h-3.5 w-14 rounded skeleton-shimmer" />
            </div>
            <div className="h-9 w-24 rounded-lg skeleton-shimmer" />
          </div>

          {/* Skeleton Hero + KPI + Cards */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div className={`p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 ${theme.cardClass}`}>
              <div className="lg:col-span-7 space-y-4">
                <div className="h-3.5 w-52 rounded skeleton-shimmer" />
                <div className="h-10 w-full rounded skeleton-shimmer" />
                <div className="h-10 w-4/5 rounded skeleton-shimmer" />
                <div className="h-4 w-full rounded skeleton-shimmer mt-2" />
                <div className="h-4 w-2/3 rounded skeleton-shimmer" />
                <div className="flex gap-3 pt-4">
                  <div className="h-11 w-44 rounded-lg skeleton-shimmer" />
                  <div className="h-11 w-36 rounded-lg skeleton-shimmer" />
                </div>
              </div>
              <div className="lg:col-span-5 min-h-[240px] rounded-xl skeleton-shimmer" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className={`p-5 space-y-3 ${theme.cardClass}`}>
                  <div className="h-3 w-28 rounded skeleton-shimmer" />
                  <div className="h-8 w-20 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className={`overflow-hidden ${theme.cardClass}`}>
                  <div className="aspect-[16/10] skeleton-shimmer" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-32 rounded skeleton-shimmer" />
                    <div className="h-5 w-4/5 rounded skeleton-shimmer" />
                    <div className="h-3.5 w-full rounded skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Curtain Reveal Mode */}
      {effect === 'curtain-reveal' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative overflow-hidden">
          <motion.div
            initial={{ scaleY: 0.92, opacity: 0.4 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-lg space-y-5"
          >
            <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.textMuted}`}>
              Portal Resmi Pendidikan Vokasi
            </p>
            <h2 className={`text-2xl sm:text-4xl font-bold ${theme.headingFontClass}`}>
              {schoolName}
            </h2>
            <div className="w-56 mx-auto h-0.5 bg-current/15 overflow-hidden">
              <div
                className="h-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${clamped}%`,
                  backgroundColor: theme.swatchAccent,
                }}
              />
            </div>
            <p className="text-xs font-mono-tabular tabular-nums opacity-75">
              Membuka tirai halaman · {clamped}%
            </p>
          </motion.div>
        </div>
      )}
    </div>
  );
}
