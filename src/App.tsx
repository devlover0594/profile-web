import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AdminPortal } from './components/admin/AdminPortal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageLoadExperience } from './components/public/PageLoadExperience';
import { PublicSite } from './components/public/PublicSite';
import { THEME_CONCEPTS } from './config/themes';
import { DEFAULT_SCHOOL_DATA } from './data/seedData';
import { FirebaseAuthProvider } from './lib/authContext';
import { loadLocalPreviewData, loadSchoolData, setActiveDatabaseDriver } from './lib/schoolService';
import { DatabaseStatusInfo, SchoolDataState } from './types/school';
import { normalizeSiteConfig } from './utils/animationHelpers';

function isAdminPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '');
  return clean === '/su' || clean.startsWith('/su/');
}

function shouldSkipLoaderDelay(): boolean {
  if (typeof window === 'undefined') return true;
  if (isAdminPath(window.location.pathname)) return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [schoolData, setSchoolData] = useState<SchoolDataState>(() => {
    const local = loadLocalPreviewData();
    if (local) {
      return {
        ...local,
        config: normalizeSiteConfig(local.config, DEFAULT_SCHOOL_DATA.config),
        media: Array.isArray(local.media) ? local.media : [],
      };
    }
    return DEFAULT_SCHOOL_DATA;
  });
  const [dataSource, setDataSource] = useState<
    'firestore' | 'server' | 'seed' | 'local-preview'
  >('seed');
  const [dbStatus, setDbStatus] = useState<DatabaseStatusInfo | null>(null);
  const [loading, setLoading] = useState(() => !shouldSkipLoaderDelay());
  const [loadProgress, setLoadProgress] = useState(12);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let mounted = true;
    const skipDelay =
      shouldSkipLoaderDelay() ||
      Boolean(reduceMotion) ||
      schoolData.config.animLoadingEffect === 'none';

    let progressTimer: number | undefined;
    if (!skipDelay) {
      progressTimer = window.setInterval(() => {
        setLoadProgress((prev) => (prev >= 92 ? 92 : prev + 14));
      }, 75);
    }

    const startTime = Date.now();
    const minVisualMs = skipDelay ? 0 : 620;

    loadSchoolData()
      .then((res) => {
        if (!mounted) return;
        setSchoolData(res.data);
        setDataSource(res.source);
        setDbStatus(res.status);

        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minVisualMs - elapsed);

        window.setTimeout(() => {
          if (!mounted) return;
          setLoadProgress(100);
          window.setTimeout(() => {
            if (mounted) setLoading(false);
          }, skipDelay ? 0 : 120);
        }, remaining);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
      if (progressTimer) window.clearInterval(progressTimer);
    };
  }, []);

  const navigateTo = (targetPath: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
      window.scrollTo({ top: 0 });
    }
  };

  const activeTheme =
    THEME_CONCEPTS[schoolData.config.themeConcept] || THEME_CONCEPTS.parallax;

  const isAdmin = isAdminPath(pathname);
  const showLoaderOverlay =
    !isAdmin &&
    loading &&
    schoolData.config.animLoadingEffect !== 'none';

  return (
    <ErrorBoundary>
      <FirebaseAuthProvider>
        <AnimatePresence>
          {showLoaderOverlay && (
            <motion.div
              key="page-loader-overlay"
              initial={{ opacity: 1 }}
              exit={
                schoolData.config.animLoadingEffect === 'curtain-reveal'
                  ? { y: '-100%', transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }
                  : { opacity: 0, transition: { duration: 0.28, ease: 'easeOut' } }
              }
              className="fixed inset-0 z-50"
            >
              <PageLoadExperience
                effect={schoolData.config.animLoadingEffect}
                progress={loadProgress}
                schoolName={schoolData.config.schoolName}
                tagline={schoolData.config.tagline}
                theme={activeTheme}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {isAdmin ? (
          <AdminPortal
            data={schoolData}
            dataSource={dataSource}
            dbStatus={dbStatus}
            onUpdateData={(next, src) => {
              setSchoolData(next);
              setDataSource(src);
            }}
            onUpdateDbStatus={(nextStatus) => {
              setDbStatus(nextStatus);
              setActiveDatabaseDriver(nextStatus.driver);
            }}
            onNavigatePublic={() => navigateTo('/')}
          />
        ) : (
          <PublicSite data={schoolData} />
        )}
      </FirebaseAuthProvider>
    </ErrorBoundary>
  );
}
