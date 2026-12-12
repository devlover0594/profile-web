import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Eye, Image as ImageIcon, Play, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ANIMATION_SPEED_LIST,
  ENTRANCE_EFFECT_LIST,
  HERO_IMAGE_EFFECT_LIST,
  HERO_TRANSITION_LIST,
  LOADING_EFFECT_LIST,
} from '../../config/animations';
import {
  BACKGROUND_STYLE_LIST,
  CUSTOM_PRESET,
  DEFAULT_CUSTOM_COLORS,
  GRADIENT_PRESETS,
  MESH_PRESETS,
  PATTERN_PRESETS,
  resolveBackground,
} from '../../config/backgrounds';
import {
  LAYOUT_STYLE_LIST,
  THEME_CONCEPTS,
  THEME_CONCEPT_LIST,
} from '../../config/themes';
import { SiteConfig } from '../../types/school';import {
  getEntranceVariants,
  getSpeedTiming,
  getStaggerDelay,
} from '../../utils/animationHelpers';
import { SmartImage } from '../common/SmartImage';
import { PageLoadExperience } from '../public/PageLoadExperience';
import { MediaSelectField } from './AdminContentTabs';

interface AdminAppearanceTabProps {
  config: SiteConfig;
  saving: boolean;
  onUpdateConfigPatch: (
    patch: Partial<SiteConfig>,
    statusText?: string
  ) => Promise<void>;
  onPreviewSite: () => void;
}

export function AdminAppearanceTab({
  config,
  saving,
  onUpdateConfigPatch,
  onPreviewSite,
}: AdminAppearanceTabProps) {
  const [previewKey, setPreviewKey] = useState(0);
  const [loaderPreviewOpen, setLoaderPreviewOpen] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(0);

  useEffect(() => {
    if (!loaderPreviewOpen) return;
    setLoaderProgress(8);
    const interval = window.setInterval(() => {
      setLoaderProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 8);
      });
    }, 95);
    const doneTimer = window.setTimeout(() => {
      setLoaderPreviewOpen(false);
    }, 1800);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(doneTimer);
    };
  }, [loaderPreviewOpen]);

  const activeTheme =
    THEME_CONCEPTS[config.themeConcept] || THEME_CONCEPTS.parallax;
  const previewVariants = getEntranceVariants(config.animEntranceEffect, false);
  const previewTiming = getSpeedTiming(config.animSpeed);

  const toggleRows: {
    key: keyof Pick<
      SiteConfig,
      | 'animStaggerEnabled'
      | 'animScrollTriggerEnabled'
      | 'animScrollProgressEnabled'
      | 'animCounterEnabled'
      | 'animHoverLiftEnabled'
    >;
    label: string;
    description: string;
    extraLabel?: string;
  }[] = [
    {
      key: 'animStaggerEnabled',
      label: 'Staggered Animation (Kemunculan Berurutan)',
      description:
        'Memberi jeda tipis beruntun antar kartu jurusan, berita, video, dan kegiatan.',
    },
    {
      key: 'animScrollTriggerEnabled',
      label: 'Scroll-Triggered Animation (Saat Digulir)',
      description:
        'Konten bagian tengah dan bawah halaman baru dimainkan saat pengunjung menggulir layar ke area tersebut.',
    },
    {
      key: 'animScrollProgressEnabled',
      label: 'Scroll Progress Bar Atas',
      description:
        'Garis tipis di tepi paling atas layar yang menampilkan kemajuan membaca halaman secara waktu-nyata.',
      extraLabel: 'Rekomendasi Tambahan',
    },
    {
      key: 'animCounterEnabled',
      label: 'Animated Counter Angka Statistik',
      description:
        'Angka statistik kampus (jumlah siswa, serapan lulusan, mitra industri) berhitung naik halus saat muncul.',
      extraLabel: 'Rekomendasi Tambahan',
    },
    {
      key: 'animHoverLiftEnabled',
      label: 'Hover Micro-Lift Kartu',
      description:
        'Memberikan gerakan naik halus 4px pada kartu konten ketika kursor diarahkan.',
      extraLabel: 'Rekomendasi Tambahan',
    },
  ];

  return (
    <div className="space-y-10">
      {loaderPreviewOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <PageLoadExperience
            effect={
              config.animLoadingEffect === 'none'
                ? 'skeleton-screen'
                : config.animLoadingEffect
            }
            progress={loaderProgress}
            schoolName={config.schoolName}
            tagline={config.tagline}
            theme={activeTheme}
            isPreview
            onDismissPreview={() => setLoaderPreviewOpen(false)}
          />,
          document.body
        )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Konsep Tampilan, Layout & Efek Animasi
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Pilih konsep visual, gaya tata letak, serta efek pemuatan dan animasi
            konten situs sekolah.
          </p>
        </div>
        <button
          type="button"
          onClick={onPreviewSite}
          className="px-4 py-2 text-sm font-medium bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>Lihat Hasil di Situs Publik</span>
        </button>
      </div>

      {/* 1. 8 Konsep Tampilan */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          1. Konsep Tampilan Visual (8 Pilihan)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {THEME_CONCEPT_LIST.map((themeMeta) => {
            const active = config.themeConcept === themeMeta.id;
            return (
              <button
                key={themeMeta.id}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={() =>
                  onUpdateConfigPatch(
                    { themeConcept: themeMeta.id },
                    `Konsep visual ${themeMeta.name} diterapkan`
                  )
                }
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-5 h-5 rounded border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: themeMeta.swatchBg }}
                        aria-hidden="true"
                      />
                      <span
                        className="w-5 h-5 rounded border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: themeMeta.swatchSurface }}
                        aria-hidden="true"
                      />
                      <span
                        className="w-5 h-5 rounded border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: themeMeta.swatchAccent }}
                        aria-hidden="true"
                      />
                    </div>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                    {themeMeta.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {themeMeta.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 5 Gaya Layout */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          2. Gaya Tata Letak / Layout (5 Pilihan)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LAYOUT_STYLE_LIST.map((layoutMeta) => {
            const active = config.layoutStyle === layoutMeta.id;
            return (
              <button
                key={layoutMeta.id}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={() =>
                  onUpdateConfigPatch(
                    { layoutStyle: layoutMeta.id },
                    `Tata letak ${layoutMeta.name} diterapkan`
                  )
                }
                className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                    {layoutMeta.name}
                  </p>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Aktif
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {layoutMeta.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Efek Muat Halaman & Animasi Konten */}
      <section className="space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              3. Efek Muat & Animasi Konten
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Atur animasi layar pemuatan awal, gerakan masuk kartu, efek gambar
              resolusi tinggi, hingga perilaku gulir.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLoaderPreviewOpen(true)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pratinjau Efek Muat</span>
          </button>
        </div>

        {/* 3A. Efek Pemuatan Halaman */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            A. Efek Pemuatan Awal (Preloader, Skeleton Screen, Progress Bar)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LOADING_EFFECT_LIST.map((opt) => {
              const active = config.animLoadingEffect === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={saving}
                  aria-pressed={active}
                  onClick={() =>
                    onUpdateConfigPatch(
                      { animLoadingEffect: opt.id },
                      `Efek muat "${opt.name}" diaktifkan`
                    )
                  }
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {opt.name}
                    </p>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Aktif
                      </span>
                    )}
                  </div>
                  {opt.isRecommendedExtra && (
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      Rekomendasi Tambahan
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3B. Entrance / Reveal Animation */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            B. Entrance / Reveal Animation Saat Elemen Muncul
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ENTRANCE_EFFECT_LIST.map((opt) => {
              const active = config.animEntranceEffect === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={saving}
                  aria-pressed={active}
                  onClick={() => {
                    onUpdateConfigPatch(
                      { animEntranceEffect: opt.id },
                      `Animasi masuk "${opt.name}" diaktifkan`
                    );
                    setPreviewKey((k) => k + 1);
                  }}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {opt.name}
                    </p>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Aktif
                      </span>
                    )}
                  </div>
                  {opt.isRecommendedExtra && (
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      Rekomendasi Tambahan
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3C. Hero & Image Load Effect */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            C. Hero & Image Load Effect
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {HERO_IMAGE_EFFECT_LIST.map((opt) => {
              const active = config.animHeroImageEffect === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={saving}
                  aria-pressed={active}
                  onClick={() => {
                    onUpdateConfigPatch(
                      { animHeroImageEffect: opt.id },
                      `Efek gambar "${opt.name}" diaktifkan`
                    );
                    setPreviewKey((k) => k + 1);
                  }}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {opt.name}
                    </p>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D. Ritme Kecepatan & Sakelar Animasi Tambahan */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Pengaturan Stagger, Scroll Trigger & Rekomendasi Tambahan
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Aktifkan atau nonaktifkan setiap perilaku animasi sesuai karakter
                sekolah Anda.
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {toggleRows.map((row) => {
                const checked = Boolean(config[row.key]);
                return (
                  <div
                    key={row.key}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {row.label}
                      </p>
                      {row.extraLabel && (
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {row.extraLabel}
                        </p>
                      )}
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {row.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-label={row.label}
                      disabled={saving}
                      onClick={() => {
                        onUpdateConfigPatch(
                          { [row.key]: !checked },
                          `${row.label} ${!checked ? 'diaktifkan' : 'dinonaktifkan'}`
                        );
                        setPreviewKey((k) => k + 1);
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        checked ? 'bg-blue-700' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          checked ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Kecepatan Transisi Animasi
              </p>
              <div className="grid grid-cols-3 gap-2">
                {ANIMATION_SPEED_LIST.map((sp) => {
                  const active = config.animSpeed === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      disabled={saving}
                      aria-pressed={active}
                      onClick={() => {
                        onUpdateConfigPatch(
                          { animSpeed: sp.id },
                          `Kecepatan animasi diubah ke ${sp.name}`
                        );
                        setPreviewKey((k) => k + 1);
                      }}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border text-center cursor-pointer transition-colors ${
                        active
                          ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {sp.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {
                  ANIMATION_SPEED_LIST.find((s) => s.id === config.animSpeed)
                    ?.description
                }
              </p>
            </div>

            {/* Interactive Live Animation Preview Box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Simulasi Langsung Animasi Kartu
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {config.animEntranceEffect} · Stagger{' '}
                    {config.animStaggerEnabled ? 'Aktif' : 'Nonaktif'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Putar Ulang</span>
                </button>
              </div>

              <div
                key={previewKey}
                className="grid grid-cols-3 gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                {[0, 1, 2].map((idx) => (
                  <motion.div
                    key={`${previewKey}-${idx}`}
                    initial={previewVariants.initial}
                    animate={previewVariants.animate}
                    whileHover={
                      config.animHoverLiftEnabled ? { y: -3 } : undefined
                    }
                    transition={{
                      duration: previewTiming.duration,
                      delay: getStaggerDelay(
                        idx,
                        config.animStaggerEnabled,
                        config.animSpeed
                      ),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
                  >
                    <div className="aspect-[4/3]">
                      <SmartImage
                        src={config.heroImageUrl}
                        alt={`Contoh kartu ${idx + 1}`}
                        imageEffect={config.animHeroImageEffect}
                        isHero={idx === 0}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2">
                      <div className="h-2 w-12 bg-slate-200 dark:bg-slate-700 rounded mb-1.5" />
                      <div className="h-2.5 w-full bg-slate-800 dark:bg-slate-300 rounded" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Latar / Background Website */}
      <section className="space-y-5 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            4. Latar / Background Website
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tambahkan sentuhan visual pada latar halaman: gradien, mesh, pola, atau
            foto. Semua dapat diatur bebas dan langsung terlihat di situs publik.
          </p>
        </div>

        {/* Style picker */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {BACKGROUND_STYLE_LIST.map((opt) => {
            const active = config.bgStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={() =>
                  onUpdateConfigPatch({ bgStyle: opt.id }, `Background "${opt.name}" diterapkan`)
                }
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{opt.name}</p>
                  {active && (
                    <Check className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  )}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{opt.description}</p>
              </button>
            );
          })}
        </div>

        {/* Preset picker for gradient / mesh / pattern */}
        {(config.bgStyle === 'gradient' || config.bgStyle === 'mesh') && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Pilihan {config.bgStyle === 'gradient' ? 'Gradien' : 'Mesh'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                  type="button"
                  disabled={saving}
                  aria-pressed={config.bgPreset === CUSTOM_PRESET.id}
                  onClick={() => onUpdateConfigPatch({ bgPreset: CUSTOM_PRESET.id }, 'Preset latar Kustom aktif — atur warna bebas')}
                  className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
                    config.bgPreset === CUSTOM_PRESET.id
                      ? 'ring-2 ring-blue-700/60 border-blue-700 dark:border-blue-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div
                    className="h-14 w-full flex items-center justify-center bg-gradient-to-br from-fuchsia-500 via-sky-500 to-emerald-400"
                    aria-hidden="true"
                  >
                    <span className="text-[11px] font-bold text-white drop-shadow">+</span>
                  </div>
                  <div className="px-2.5 py-1.5 text-left bg-white dark:bg-slate-900">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{CUSTOM_PRESET.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Warna bebas</p>
                  </div>
                </button>
                {(config.bgStyle === 'gradient' ? GRADIENT_PRESETS : MESH_PRESETS).map((preset) => {
                  const active = config.bgPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={saving}
                      aria-pressed={active}
                      onClick={() => onUpdateConfigPatch({ bgPreset: preset.id }, `Preset latar "${preset.name}" diterapkan`)}
                      className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
                        active ? 'ring-2 ring-blue-700/60 border-blue-700 dark:border-blue-500' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className="h-14 w-full"
                        style={{ backgroundImage: activeTheme.isDark ? preset.dark : preset.light }}
                        aria-hidden="true"
                      />
                      <div className="px-2.5 py-1.5 text-left bg-white dark:bg-slate-900">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{preset.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{preset.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {config.bgPreset === CUSTOM_PRESET.id && (
              <div className="space-y-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Color Picker Bebas ({config.bgStyle === 'gradient' ? 'Gradien' : 'Mesh'})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {([
                    { key: 'bgColorFrom', label: config.bgStyle === 'gradient' ? 'Warna Awal' : 'Noda 1', def: DEFAULT_CUSTOM_COLORS.from },
                    { key: 'bgColorTo', label: config.bgStyle === 'gradient' ? 'Warna Akhir' : 'Noda 2', def: DEFAULT_CUSTOM_COLORS.to },
                    { key: 'bgColorAccent', label: config.bgStyle === 'gradient' ? 'Warna Tengah (opsional)' : 'Noda 3', def: DEFAULT_CUSTOM_COLORS.accent },
                  ] as const).map((c) => (
                    <div key={c.key}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        {c.label}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label={c.label}
                          value={/^[#][0-9a-fA-F]{6}$/.test(String(config[c.key])) ? String(config[c.key]) : c.def}
                          onChange={(e) =>
                            onUpdateConfigPatch({ bgPreset: 'custom', [c.key]: e.target.value } as Partial<SiteConfig>, 'Warna latar kustom diperbarui')
                          }
                          className="h-9 w-12 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 cursor-pointer"
                        />
                        <input
                          type="text"
                          aria-label={`${c.label} (kode hex)`}
                          value={String(config[c.key] ?? '')}
                          onChange={(e) =>
                            onUpdateConfigPatch({ bgPreset: 'custom', [c.key]: e.target.value } as Partial<SiteConfig>, 'Warna latar kustom diperbarui')
                          }
                          className="flex-1 min-w-0 px-2.5 py-2 text-xs font-mono-tabular uppercase border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {config.bgStyle === 'gradient' && (
                  <div>
                    <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>Arah Gradien</span>
                      <span className="tabular-nums">{config.bgGradientAngle}°</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={config.bgGradientAngle}
                      onChange={(e) =>
                        onUpdateConfigPatch({ bgGradientAngle: Number(e.target.value) }, 'Arah gradien diperbarui')
                      }
                      className="w-full accent-blue-700 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {config.bgStyle === 'pattern' && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Pilihan Pola
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {PATTERN_PRESETS.map((preset) => {
                const active = config.bgPreset === preset.id;
                const preview = resolveBackground(
                  { ...config, bgStyle: 'pattern', bgPreset: preset.id },
                  activeTheme
                );
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={saving}
                    aria-pressed={active}
                    onClick={() => onUpdateConfigPatch({ bgPreset: preset.id }, `Pola latar "${preset.name}" diterapkan`)}
                    className={`rounded-xl border overflow-hidden cursor-pointer transition-all ${
                      active ? 'ring-2 ring-blue-700/60 border-blue-700 dark:border-blue-500' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="h-14 w-full" style={preview?.style} aria-hidden="true" />
                    <div className="px-2.5 py-1.5 text-left bg-white dark:bg-slate-900">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{preset.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {config.bgStyle === 'image' && (
          <div className="space-y-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <MediaSelectField
              label="Gambar Latar (dari Storage / URL)"
              value={config.bgImageUrl}
              onChange={(url) => onUpdateConfigPatch({ bgImageUrl: url }, 'Gambar latar diperbarui')}
              mediaItems={[]}
              placeholder="/src/assets/images/... atau https://..."
            />
            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  Tingkat Redup (Overlay)
                </span>
                <span className="tabular-nums">{config.bgImageOpacity}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={config.bgImageOpacity}
                onChange={(e) =>
                  onUpdateConfigPatch({ bgImageOpacity: Number(e.target.value) }, 'Overlay latar diperbarui')
                }
                className="w-full accent-blue-700 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Semakin tinggi, semakin redup agar teks tetap mudah dibaca.
              </p>
            </div>
          </div>
        )}

        {(config.bgStyle === 'gradient' || config.bgStyle === 'mesh') && (
          <div className="flex items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Latar Bergerak (Animasi Gradien / Mesh)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Warna latar bergerak sangat halus. Otomatis berhenti bila perangkat
                pengunjung mengaktifkan mode hemat gerak.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.bgAnimated}
              aria-label="Latar bergerak"
              disabled={saving}
              onClick={() => onUpdateConfigPatch({ bgAnimated: !config.bgAnimated }, `Latar bergerak ${!config.bgAnimated ? 'diaktifkan' : 'dinonaktifkan'}`)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                config.bgAnimated ? 'bg-blue-700' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${config.bgAnimated ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        )}

        {/* Live full-width preview */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Pratinjau Latar
          </p>
          <div
            className={`relative h-40 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden ${
              resolveBackground(config, activeTheme)?.className ?? ''
            }`}
            style={{
              backgroundColor: activeTheme.swatchBg,
              ...(resolveBackground(config, activeTheme)?.style ?? {}),
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
              <div className="max-w-md">
                <p className={`text-lg font-bold ${activeTheme.textPrimary}`}>
                  {config.schoolName || 'Nama Sekolah'}
                </p>
                <p className={`text-sm mt-1 ${activeTheme.textMuted}`}>
                  {config.tagline || 'Tagline sekolah'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Hero / Banner Slide */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            5. Hero / Banner Slide
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tampilkan beberapa gambar pada banner utama sebagai slideshow. Jika kosong,
            hero memakai satu "Gambar Hero Utama" dari tab Info Dasar.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Daftar Slide ({(config.heroSlides || []).length})
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving || !config.heroImageUrl}
                onClick={() =>
                  onUpdateConfigPatch(
                    { heroSlides: Array.from(new Set([...(config.heroSlides || []), config.heroImageUrl])) },
                    'Gambar hero utama ditambahkan ke slide'
                  )
                }
                className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                + Gambar Hero Utama
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  onUpdateConfigPatch(
                    { heroSlides: [...(config.heroSlides || []), config.heroImageUrl || ''] },
                    'Slide baru ditambahkan'
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                Tambah Slide
              </button>
            </div>
          </div>

          {(config.heroSlides || []).length === 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              Belum ada slide. Hero memakai satu gambar utama.
            </p>
          )}

          <div className="space-y-3">
            {(config.heroSlides || []).map((url, i) => {
              const setSlides = (next: string[]) =>
                onUpdateConfigPatch({ heroSlides: next }, 'Slide hero diperbarui');
              return (
                <div
                  key={i}
                  className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Slide #{i + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Naikkan slide"
                        disabled={saving || i === 0}
                        onClick={() => {
                          const arr = [...(config.heroSlides || [])];
                          [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                          setSlides(arr);
                        }}
                        className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-md disabled:opacity-40 cursor-pointer"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label="Turunkan slide"
                        disabled={saving || i === (config.heroSlides || []).length - 1}
                        onClick={() => {
                          const arr = [...(config.heroSlides || [])];
                          [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
                          setSlides(arr);
                        }}
                        className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-md disabled:opacity-40 cursor-pointer"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        aria-label="Hapus slide"
                        disabled={saving}
                        onClick={() => setSlides((config.heroSlides || []).filter((_, x) => x !== i))}
                        className="px-2 py-1 text-xs border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <MediaSelectField
                    label="Gambar Slide"
                    value={url}
                    onChange={(val) => {
                      const arr = [...(config.heroSlides || [])];
                      arr[i] = val;
                      setSlides(arr);
                    }}
                    mediaItems={[]}
                    placeholder="/src/assets/images/... atau https://..."
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Efek Transisi Slide
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {HERO_TRANSITION_LIST.map((opt) => {
              const active = (config.heroTransition || 'fade') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={saving}
                  aria-pressed={active}
                  onClick={() => onUpdateConfigPatch({ heroTransition: opt.id }, `Transisi hero "${opt.name}" diterapkan`)}
                  className={`text-left p-3 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{opt.name}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="flex flex-wrap gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            {([
              { key: 'heroAutoplay', label: 'Putar Otomatis' },
              { key: 'heroShowArrows', label: 'Tombol Panah' },
              { key: 'heroShowDots', label: 'Indikator Titik' },
            ] as const).map((t) => {
              const checked = Boolean(config[t.key]);
              return (
                <label key={t.key} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={saving}
                    onChange={(e) => onUpdateConfigPatch({ [t.key]: e.target.checked } as Partial<SiteConfig>, `${t.label} ${e.target.checked ? 'aktif' : 'nonaktif'}`)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 accent-blue-700"
                  />
                  <span>{t.label}</span>
                </label>
              );
            })}
          </div>
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <span>Jeda Antar Slide</span>
              <span className="tabular-nums">{config.heroInterval} detik</span>
            </label>
            <input
              type="range"
              min={2}
              max={30}
              step={1}
              value={config.heroInterval}
              disabled={saving}
              onChange={(e) => onUpdateConfigPatch({ heroInterval: Number(e.target.value) }, 'Jeda slide hero diperbarui')}
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
