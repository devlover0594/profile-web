import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Building2,
  Database,
  ExternalLink,
  Film,
  GraduationCap,
  HardDrive,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { LAYOUT_STYLES, THEME_CONCEPTS } from '../../config/themes';
import { HERO_TRANSITION_LIST } from '../../config/animations';
import { DEFAULT_SCHOOL_DATA } from '../../data/seedData';
import {
  auth,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../../lib/firebase';
import {
  deleteMediaFromStorage,
  deleteMediaItemFromFirestore,
  upsertMediaItemToFirestore,
} from '../../lib/mediaService';
import {
  clearLocalPreviewData,
  deleteActivityFromFirestore,
  deleteInquiryFromFirestore,
  deleteMajorFromFirestore,
  deleteNewsFromFirestore,
  deleteSectionFromFirestore,
  deleteTeacherFromFirestore,
  deleteVideoFromFirestore,
  loadInquiriesFromFirestore,
  saveLocalPreviewData,
  saveSectionsToFirestore,
  saveSiteConfigToFirestore,
  seedAllToFirestore,
  updateInquiryStatusInFirestore,
  upsertActivityToFirestore,
  upsertMajorToFirestore,
  upsertNewsToFirestore,
  upsertTeacherToFirestore,
  upsertVideoToFirestore,
} from '../../lib/schoolService';
import {
  claimServerAdminPassword,
  deleteActivityFromServer,
  deleteInquiryFromServer,
  deleteMajorFromServer,
  deleteMediaFromServer,
  deleteNewsFromServer,
  deleteSectionFromServer,
  deleteTeacherFromServer,
  deleteVideoFromServer,
  fetchServerAuthStatus,
  loadInquiriesFromServer,
  loginServerAdminPassword,
  reorderActivitiesOnServer,
  reorderMajorsOnServer,
  reorderNewsOnServer,
  reorderTeachersOnServer,
  reorderVideosOnServer,
  saveSectionsToServer,
  saveSiteConfigToServer,
  seedAllToServer,
  setServerAdminToken,
  updateInquiryStatusOnServer,
  upsertActivityToServer,
  upsertMajorToServer,
  upsertMediaToServer,
  upsertNewsToServer,
  upsertTeacherToServer,
  upsertVideoToServer,
} from '../../lib/serverApi';
import {
  ActivityItem,
  DatabaseStatusInfo,
  HomeSection,
  Major,
  MediaItem,
  NewsArticle,
  PpdbInquiry,
  SchoolDataState,
  SiteConfig,
  Teacher,
  VideoItem,
} from '../../types/school';
import { AdminAppearanceTab } from './AdminAppearanceTab';
import {
  ActivitiesManagerTab,
  MajorsManagerTab,
  MediaSelectField,
  NewsManagerTab,
  SectionsManagerTab,
  TeachersManagerTab,
  VideosManagerTab,
} from './AdminContentTabs';
import { AdminDatabaseTab } from './AdminDatabaseTab';
import { AdminStorageTab } from './AdminStorageTab';
import { RichTextEditor } from './RichTextEditor';

const ADMIN_THEME_KEY = 'bakti_nusantara_admin_theme_v1';

type AdminTab =
  | 'overview'
  | 'info'
  | 'sections'
  | 'majors'
  | 'news'
  | 'videos'
  | 'activities'
  | 'teachers'
  | 'storage'
  | 'database'
  | 'appearance'
  | 'inquiries';

interface AdminPortalProps {
  data: SchoolDataState;
  dataSource: 'firestore' | 'server' | 'seed' | 'local-preview';
  dbStatus: DatabaseStatusInfo | null;
  onUpdateData: (
    next: SchoolDataState,
    source: 'firestore' | 'server' | 'local-preview' | 'seed'
  ) => void;
  onUpdateDbStatus: (nextStatus: DatabaseStatusInfo) => void;
  onNavigatePublic: () => void;
}

export function AdminPortal({
  data,
  dataSource,
  dbStatus,
  onUpdateData,
  onUpdateDbStatus,
  onNavigatePublic,
}: AdminPortalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [serverAuthenticated, setServerAuthenticated] = useState(false);
  const [serverStatus, setServerStatus] = useState<DatabaseStatusInfo | null>(
    dbStatus
  );
  const [serverPassword, setServerPassword] = useState('');
  const [showServerGateInFirestore, setShowServerGateInFirestore] = useState(false);
  const [localPreviewActive, setLocalPreviewActive] = useState(
    dataSource === 'local-preview'
  );
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [adminTheme, setAdminTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      return window.localStorage.getItem(ADMIN_THEME_KEY) === 'dark'
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    if (dbStatus) setServerStatus(dbStatus);
  }, [dbStatus]);

  const refreshServerAuth = async () => {
    try {
      const res = await fetchServerAuthStatus();
      setServerStatus(res);
      setServerAuthenticated(res.authenticated);
      onUpdateDbStatus(res);
    } catch {
      // Static mode without Express backend
    }
  };

  useEffect(() => {
    refreshServerAuth();
  }, []);

  const toggleAdminTheme = () => {
    setAdminTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(ADMIN_THEME_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  // Draft state for Basic School Info form
  const [infoDraft, setInfoDraft] = useState<SiteConfig>(data.config);
  const [inquiries, setInquiries] = useState<PpdbInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  useEffect(() => {
    setInfoDraft(data.config);
  }, [data.config]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const activeDriver = serverStatus?.driver ?? 'firestore';
  const isServerDbMode = activeDriver !== 'firestore';
  const isCloudAuthenticated = Boolean(user && user.emailVerified);
  const isLiveAuthorized = isServerDbMode
    ? serverAuthenticated
    : isCloudAuthenticated;
  const isUnlocked =
    isCloudAuthenticated || serverAuthenticated || localPreviewActive;

  useEffect(() => {
    if (activeTab !== 'inquiries') return;
    if (isServerDbMode && serverAuthenticated) {
      setLoadingInquiries(true);
      loadInquiriesFromServer()
        .then(setInquiries)
        .catch(() => setInquiries([]))
        .finally(() => setLoadingInquiries(false));
    } else if (!isServerDbMode && isCloudAuthenticated) {
      setLoadingInquiries(true);
      loadInquiriesFromFirestore()
        .then(setInquiries)
        .catch(() => setInquiries([]))
        .finally(() => setLoadingInquiries(false));
    }
  }, [activeTab, isServerDbMode, serverAuthenticated, isCloudAuthenticated]);

  const showStatus = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const commitState = async (
    nextData: SchoolDataState,
    tasks?: {
      firestore?: () => Promise<void>;
      server?: () => Promise<void>;
    },
    successText = 'Perubahan berhasil disimpan.'
  ) => {
    setSaving(true);
    try {
      if (isServerDbMode && serverAuthenticated && tasks?.server) {
        await tasks.server();
        clearLocalPreviewData();
        onUpdateData(nextData, 'server');
        showStatus(`${successText} (Tersimpan ke ${activeDriver.toUpperCase()})`);
      } else if (!isServerDbMode && isCloudAuthenticated && tasks?.firestore) {
        await tasks.firestore();
        clearLocalPreviewData();
        onUpdateData(nextData, 'firestore');
        showStatus(`${successText} (Tersimpan ke Cloud Firestore)`);
      } else {
        saveLocalPreviewData(nextData);
        onUpdateData(nextData, 'local-preview');
        showStatus(`${successText} (Mode Pratinjau Lokal)`);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan ke database. Pastikan Anda masuk sebagai admin.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInAdminWithGoogle();
      setLocalPreviewActive(false);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google.'
      );
    }
  };

  const handleServerPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (serverStatus?.needsAdminClaim) {
        await claimServerAdminPassword(serverPassword);
      } else {
        await loginServerAdminPassword(serverPassword);
      }
      setServerPassword('');
      setLocalPreviewActive(false);
      await refreshServerAuth();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal masuk sebagai admin server.'
      );
    }
  };

  const handleLogout = async () => {
    if (user) {
      await signOutAdmin();
    }
    setServerAdminToken(null);
    setServerAuthenticated(false);
    setLocalPreviewActive(false);
  };

  const handleSaveSchoolInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const firstSlide = (infoDraft.heroSlides || []).find(Boolean) || '';
    const nextConfig: SiteConfig = {
      ...infoDraft,
      // Keep the single hero image in sync with the first slide (fallback/preview).
      heroImageUrl: firstSlide || infoDraft.heroImageUrl,
    };
    const nextData: SchoolDataState = {
      ...data,
      config: nextConfig,
    };
    await commitState(
      nextData,
      {
        firestore: () => saveSiteConfigToFirestore(nextConfig),
        server: () => saveSiteConfigToServer(nextConfig),
      },
      'Informasi dasar sekolah disimpan'
    );
  };

  const handleUpdateAppearancePatch = async (
    patch: Partial<SiteConfig>,
    statusText = 'Tampilan & animasi situs diperbarui'
  ) => {
    const nextConfig: SiteConfig = {
      ...data.config,
      ...patch,
    };
    const nextData: SchoolDataState = {
      ...data,
      config: nextConfig,
    };
    await commitState(
      nextData,
      {
        firestore: () => saveSiteConfigToFirestore(nextConfig),
        server: () => saveSiteConfigToServer(nextConfig),
      },
      statusText
    );
  };

  const handleSaveSections = async (nextSections: HomeSection[]) => {
    const nextData: SchoolDataState = { ...data, sections: nextSections };
    await commitState(
      nextData,
      {
        firestore: () => saveSectionsToFirestore(nextSections),
        server: () => saveSectionsToServer(nextSections),
      },
      'Seksi halaman depan diperbarui'
    );
  };

  const handleDeleteSection = async (id: string) => {
    const nextSections = data.sections
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, order: idx }));
    await commitState(
      { ...data, sections: nextSections },
      {
        firestore: async () => {
          await deleteSectionFromFirestore(id);
          await saveSectionsToFirestore(nextSections);
        },
        server: async () => {
          await deleteSectionFromServer(id);
          await saveSectionsToServer(nextSections);
        },
      },
      'Seksi halaman dihapus'
    );
  };

  const handleSaveMedia = async (item: MediaItem) => {
    const exists = data.media.some((m) => m.id === item.id);
    const nextMedia = exists
      ? data.media.map((m) => (m.id === item.id ? item : m))
      : [item, ...data.media];
    await commitState(
      { ...data, media: nextMedia },
      {
        firestore: () => upsertMediaItemToFirestore(item),
        server: () => upsertMediaToServer(item),
      },
      'Media tersimpan ke Storage & daftar file'
    );
  };

  const handleServerMediaUploaded = (item: MediaItem) => {
    const nextMedia = [item, ...data.media.filter((m) => m.id !== item.id)];
    onUpdateData({ ...data, media: nextMedia }, 'server');
    showStatus(`Berkas "${item.name}" terunggah ke folder server /uploads.`);
  };

  const handleDeleteMedia = async (item: MediaItem) => {
    const nextMedia = data.media.filter((m) => m.id !== item.id);
    await commitState(
      { ...data, media: nextMedia },
      {
        firestore: async () => {
          if (item.storagePath) {
            await deleteMediaFromStorage(item.storagePath);
          }
          await deleteMediaItemFromFirestore(item.id);
        },
        server: () => deleteMediaFromServer(item.id),
      },
      'Media dihapus dari Storage'
    );
  };

  const handleSaveMajor = async (item: Major) => {
    const exists = data.majors.some((m) => m.id === item.id);
    const nextMajors = exists
      ? data.majors.map((m) => (m.id === item.id ? item : m))
      : [...data.majors, item];
    await commitState(
      { ...data, majors: nextMajors },
      {
        firestore: () => upsertMajorToFirestore(item),
        server: () => upsertMajorToServer(item),
      },
      'Program kejuruan disimpan'
    );
  };

  const handleDeleteMajor = async (id: string) => {
    const nextMajors = data.majors
      .filter((m) => m.id !== id)
      .map((m, i) => ({ ...m, order: i }));
    await commitState(
      { ...data, majors: nextMajors },
      {
        firestore: () => deleteMajorFromFirestore(id),
        server: () => deleteMajorFromServer(id),
      },
      'Program kejuruan dihapus'
    );
  };

  const handleReorderMajors = async (nextMajors: Major[]) => {
    await commitState(
      { ...data, majors: nextMajors },
      {
        firestore: async () => {
          for (const m of nextMajors) {
            await upsertMajorToFirestore(m);
          }
        },
        server: () => reorderMajorsOnServer(nextMajors),
      },
      'Urutan kejuruan diperbarui'
    );
  };

  const handleSaveNews = async (item: NewsArticle) => {
    const exists = data.news.some((n) => n.id === item.id);
    const nextNews = exists
      ? data.news.map((n) => (n.id === item.id ? item : n))
      : [item, ...data.news].map((n, idx) => ({ ...n, order: idx }));
    await commitState(
      { ...data, news: nextNews },
      {
        firestore: () => upsertNewsToFirestore(item),
        server: () => upsertNewsToServer(item),
      },
      'Artikel berita disimpan'
    );
  };

  const handleDeleteNews = async (id: string) => {
    const nextNews = data.news
      .filter((n) => n.id !== id)
      .map((n, i) => ({ ...n, order: i }));
    await commitState(
      { ...data, news: nextNews },
      {
        firestore: () => deleteNewsFromFirestore(id),
        server: () => deleteNewsFromServer(id),
      },
      'Artikel berita dihapus'
    );
  };

  const handleReorderNews = async (nextNews: NewsArticle[]) => {
    await commitState(
      { ...data, news: nextNews },
      {
        firestore: async () => {
          for (const n of nextNews) {
            await upsertNewsToFirestore(n);
          }
        },
        server: () => reorderNewsOnServer(nextNews),
      },
      'Urutan berita diperbarui'
    );
  };

  const handleSaveVideo = async (item: VideoItem) => {
    const exists = data.videos.some((v) => v.id === item.id);
    const nextVideos = exists
      ? data.videos.map((v) => (v.id === item.id ? item : v))
      : [...data.videos, item];
    await commitState(
      { ...data, videos: nextVideos },
      {
        firestore: () => upsertVideoToFirestore(item),
        server: () => upsertVideoToServer(item),
      },
      'Entri video disimpan'
    );
  };

  const handleDeleteVideo = async (id: string) => {
    const nextVideos = data.videos
      .filter((v) => v.id !== id)
      .map((v, i) => ({ ...v, order: i }));
    await commitState(
      { ...data, videos: nextVideos },
      {
        firestore: () => deleteVideoFromFirestore(id),
        server: () => deleteVideoFromServer(id),
      },
      'Video dihapus'
    );
  };

  const handleReorderVideos = async (nextVideos: VideoItem[]) => {
    await commitState(
      { ...data, videos: nextVideos },
      {
        firestore: async () => {
          for (const v of nextVideos) {
            await upsertVideoToFirestore(v);
          }
        },
        server: () => reorderVideosOnServer(nextVideos),
      },
      'Urutan galeri video diperbarui'
    );
  };

  const handleSaveActivity = async (item: ActivityItem) => {
    const exists = data.activities.some((a) => a.id === item.id);
    const nextActivities = exists
      ? data.activities.map((a) => (a.id === item.id ? item : a))
      : [...data.activities, item];
    await commitState(
      { ...data, activities: nextActivities },
      {
        firestore: () => upsertActivityToFirestore(item),
        server: () => upsertActivityToServer(item),
      },
      'Kegiatan sekolah disimpan'
    );
  };

  const handleDeleteActivity = async (id: string) => {
    const nextActivities = data.activities
      .filter((a) => a.id !== id)
      .map((a, i) => ({ ...a, order: i }));
    await commitState(
      { ...data, activities: nextActivities },
      {
        firestore: () => deleteActivityFromFirestore(id),
        server: () => deleteActivityFromServer(id),
      },
      'Kegiatan sekolah dihapus'
    );
  };

  const handleReorderActivities = async (nextActivities: ActivityItem[]) => {
    await commitState(
      { ...data, activities: nextActivities },
      {
        firestore: async () => {
          for (const a of nextActivities) {
            await upsertActivityToFirestore(a);
          }
        },
        server: () => reorderActivitiesOnServer(nextActivities),
      },
      'Urutan kegiatan diperbarui'
    );
  };

  const handleSaveTeacher = async (item: Teacher) => {
    const exists = data.teachers.some((t) => t.id === item.id);
    const nextTeachers = exists
      ? data.teachers.map((t) => (t.id === item.id ? item : t))
      : [...data.teachers, item];
    await commitState(
      { ...data, teachers: nextTeachers },
      {
        firestore: () => upsertTeacherToFirestore(item),
        server: () => upsertTeacherToServer(item),
      },
      'Data guru / staf disimpan'
    );
  };

  const handleDeleteTeacher = async (id: string) => {
    const nextTeachers = data.teachers
      .filter((t) => t.id !== id)
      .map((t, i) => ({ ...t, order: i }));
    await commitState(
      { ...data, teachers: nextTeachers },
      {
        firestore: () => deleteTeacherFromFirestore(id),
        server: () => deleteTeacherFromServer(id),
      },
      'Data guru / staf dihapus'
    );
  };

  const handleReorderTeachers = async (nextTeachers: Teacher[]) => {
    await commitState(
      { ...data, teachers: nextTeachers },
      {
        firestore: async () => {
          for (const t of nextTeachers) {
            await upsertTeacherToFirestore(t);
          }
        },
        server: () => reorderTeachersOnServer(nextTeachers),
      },
      'Urutan guru / staf diperbarui'
    );
  };

  const handleSyncSeedToDatabase = async () => {
    if (!isLiveAuthorized) return;
    setSaving(true);
    try {
      if (isServerDbMode && serverAuthenticated) {
        await seedAllToServer(data);
        clearLocalPreviewData();
        onUpdateData(data, 'server');
        showStatus(
          `Seluruh konten berhasil disinkronkan ke ${activeDriver.toUpperCase()}.`
        );
      } else if (!isServerDbMode && isCloudAuthenticated) {
        await seedAllToFirestore(data);
        clearLocalPreviewData();
        onUpdateData(data, 'firestore');
        showStatus('Seluruh konten berhasil disinkronkan ke Cloud Firestore.');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal menyinkronkan ke database.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = () => {
    clearLocalPreviewData();
    onUpdateData(DEFAULT_SCHOOL_DATA, 'seed');
    showStatus('Konten lokal dikembalikan ke data bawaan.');
  };

  // Auth Gate Screen at /su
  if (!authReady && !isServerDbMode) {
    return (
      <div className={adminTheme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
          <p className="text-sm font-medium">Memeriksa sesi pengelola...</p>
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    const usePasswordGate = isServerDbMode || showServerGateInFirestore;
    return (
      <div className={adminTheme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 text-[11px] font-semibold uppercase rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    DB: {activeDriver}
                  </span>
                  <button
                    type="button"
                    onClick={toggleAdminTheme}
                    aria-label={
                      adminTheme === 'dark'
                        ? 'Aktifkan Mode Terang'
                        : 'Aktifkan Mode Gelap'
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {adminTheme === 'dark' ? (
                      <>
                        <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Terang</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Gelap</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Panel Pengelola Konten (/su)
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {usePasswordGate
                  ? serverStatus?.needsAdminClaim
                    ? 'Instalasi Docker/Self-Hosted terdeteksi. Tetapkan password admin pertama kali untuk mengamankan panel pengelola.'
                    : 'Masukkan password administrator server untuk mengelola konten website dan database.'
                  : 'Masuk menggunakan akun Google administrator resmi sekolah untuk mengelola profil, kejuruan, berita, video, media storage, serta tema tampilan situs.'}
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-700 dark:text-red-300 break-words">
                {authError}
              </div>
            )}

            {usePasswordGate && (
              <form onSubmit={handleServerPasswordSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {serverStatus?.needsAdminClaim
                      ? 'Buat Password Admin Baru (min. 6 karakter)'
                      : 'Password Admin'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={serverPassword}
                    onChange={(e) => setServerPassword(e.target.value)}
                    placeholder="Masukkan password admin..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {serverStatus?.needsAdminClaim
                      ? 'Simpan Password & Masuk'
                      : 'Masuk Panel Admin'}
                  </span>
                </button>
              </form>
            )}

            <div className="space-y-3">
              {!isServerDbMode && !showServerGateInFirestore && (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full py-2.5 px-4 bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Masuk dengan Akun Google Admin
                </button>
              )}

              {!isServerDbMode && serverStatus && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setShowServerGateInFirestore((v) => !v);
                  }}
                  className="w-full py-2 px-4 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {showServerGateInFirestore
                    ? '← Kembali ke Login Google Admin'
                    : 'Masuk dengan Password Admin Server (Docker / DB Lokal)'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setLocalPreviewActive(true)}
                className="w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-sm font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Buka Mode Pratinjau Editor Lokal
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Mode Pratinjau Editor Lokal menyimpan perubahan di peramban ini saja
              untuk keperluan uji coba tata letak dan penyuntingan tanpa mengubah data
              cloud maupun database server.
            </p>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onNavigatePublic}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
              >
                ← Kembali ke Halaman Publik Sekolah
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Ringkasan',
      icon: <LayoutDashboard className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'info',
      label: 'Info Dasar Sekolah',
      icon: <Building2 className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'sections',
      label: 'Susun Seksi (CRUD & Urutan)',
      icon: <Layers className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'majors',
      label: 'Program Kejuruan',
      icon: <GraduationCap className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'news',
      label: 'Berita & Headline',
      icon: <Newspaper className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'videos',
      label: 'Galeri Video',
      icon: <Film className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'activities',
      label: 'Kegiatan Sekolah',
      icon: <Trophy className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'teachers',
      label: 'Guru & Staf',
      icon: <Users className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'storage',
      label: 'Storage & File Manager',
      icon: <HardDrive className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'database',
      label: 'Database & Docker',
      icon: <Database className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'appearance',
      label: 'Tampilan & Tata Letak',
      icon: <Palette className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'inquiries',
      label: 'Kotak Masuk PPDB',
      icon: <Inbox className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || 'Ringkasan';

  return (
    <div className={adminTheme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors">
        {/* Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
          <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
              CMS {data.config.schoolName}
            </span>
          </div>

          <nav aria-label="Menu Admin" className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <p className="text-slate-500 dark:text-slate-400 truncate">
                {isServerDbMode
                  ? serverAuthenticated
                    ? `Admin Server (${activeDriver.toUpperCase()})`
                    : 'Mode Pratinjau Lokal'
                  : isCloudAuthenticated
                    ? user?.email
                    : 'Mode Pratinjau Lokal'}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keluar Panel</span>
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  aria-label="Menu navigasi admin"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {mobileMenuOpen ? (
                    <X className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Menu className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                  Panel /su <span className="mx-1">/</span>{' '}
                  <strong className="text-slate-900 dark:text-slate-100">{activeLabel}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <span className="hidden md:inline-block text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium uppercase">
                  {isLiveAuthorized ? activeDriver : 'Pratinjau Lokal'}
                </span>
              <button
                type="button"
                onClick={toggleAdminTheme}
                aria-label={
                  adminTheme === 'dark'
                    ? 'Ubah panel admin ke mode terang'
                    : 'Ubah panel admin ke mode gelap'
                }
                title={adminTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                className="px-2.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {adminTheme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span className="hidden sm:inline">Terang</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Gelap</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onNavigatePublic}
                className="px-3.5 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>Lihat Situs Publik</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {mobileMenuOpen && (
            <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-3 grid grid-cols-2 gap-1.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg text-left ${
                    activeTab === item.id
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          )}

          <main className="flex-1 p-4 sm:p-8 max-w-5xl w-full mx-auto space-y-6">
            {feedback && (
              <div
                role="status"
                className="p-3.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm font-medium rounded-xl"
              >
                {feedback}
              </div>
            )}

            {authError && (
              <div className="p-3.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-300 text-xs rounded-xl break-words">
                {authError}
              </div>
            )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Ringkasan Konten Sekolah
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Kelola seluruh informasi {data.config.schoolName} dari satu tempat.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Program Kejuruan</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">
                    {data.majors.length}
                  </p>
                </div>
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Artikel Berita</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">
                    {data.news.length}
                  </p>
                </div>
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Galeri Video</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">
                    {data.videos.length}
                  </p>
                </div>
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Kegiatan Siswa</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">
                    {data.activities.length}
                  </p>
                </div>
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl col-span-2 lg:col-span-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Media Storage</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">
                    {data.media.length}
                  </p>
                </div>
              </div>

              <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Konfigurasi Tampilan Aktif
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {THEME_CONCEPTS[data.config.themeConcept]?.name} ·{' '}
                    {LAYOUT_STYLES[data.config.layoutStyle]?.name}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('database')}
                    className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg cursor-pointer"
                  >
                    Pilih Database ({activeDriver.toUpperCase()})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('storage')}
                    className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg cursor-pointer"
                  >
                    Buka Storage Media
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('appearance')}
                    className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
                  >
                    Ubah Konsep Tampilan
                  </button>
                  {isLiveAuthorized ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSyncSeedToDatabase}
                      className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        Sinkronkan Semua ke {activeDriver.toUpperCase()}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetToDefault}
                      className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer"
                    >
                      Reset Data Lokal
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'info' && (
            <form onSubmit={handleSaveSchoolInfo} className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Informasi Dasar & Profil Sekolah
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Perbarui identitas sekolah, tajuk utama, gambar hero, sambutan
                    kepala sekolah, visi, misi, serta statistik.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Profil'}
                </button>
              </div>

              <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nama Sekolah
                    </label>
                    <input
                      type="text"
                      value={infoDraft.schoolName}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, schoolName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Tagline Singkat
                    </label>
                    <input
                      type="text"
                      value={infoDraft.tagline}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Judul Utama Beranda (Hero)
                  </label>
                  <input
                    type="text"
                    value={infoDraft.heroTitle}
                    onChange={(e) =>
                      setInfoDraft({ ...infoDraft, heroTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Subjudul Beranda
                  </label>
                  <textarea
                    rows={2}
                    value={infoDraft.heroSubtitle}
                    onChange={(e) =>
                      setInfoDraft({ ...infoDraft, heroSubtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>

                {/* Hero / Banner slideshow editor (satu-satunya kontrol hero) */}
                <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3 bg-slate-50/60 dark:bg-slate-950/40">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        Banner / Slideshow Hero
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Kelola beberapa gambar banner yang tampil bergantian (slide) di
                        halaman utama. Urutan pertama = gambar hero.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setInfoDraft({
                            ...infoDraft,
                            heroSlides: [
                              ...(infoDraft.heroSlides || []),
                              data.media[0]?.url || '/src/assets/images/smkn2pwk/slider/1794748345_6Wf03paV.webp',
                            ],
                          })
                        }
                        className="px-3 py-1.5 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 cursor-pointer"
                      >
                        Tambah Slide
                      </button>
                    </div>
                  </div>

                  {(infoDraft.heroSlides || []).length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                      Belum ada slide. Klik "Tambah Slide" lalu pilih gambar dari Storage.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {(infoDraft.heroSlides || []).map((url, i) => {
                        const arr = [...(infoDraft.heroSlides || [])];
                        const setArr = (next: string[]) => setInfoDraft({ ...infoDraft, heroSlides: next });
                        return (
                          <div
                            key={i}
                            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Slide #{i + 1}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  aria-label="Naikkan slide"
                                  disabled={i === 0}
                                  onClick={() => {
                                    const a = [...arr];
                                    [a[i - 1], a[i]] = [a[i], a[i - 1]];
                                    setArr(a);
                                  }}
                                  className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-md disabled:opacity-40 cursor-pointer"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  aria-label="Turunkan slide"
                                  disabled={i === arr.length - 1}
                                  onClick={() => {
                                    const a = [...arr];
                                    [a[i + 1], a[i]] = [a[i], a[i + 1]];
                                    setArr(a);
                                  }}
                                  className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-md disabled:opacity-40 cursor-pointer"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  aria-label="Hapus slide"
                                  onClick={() => setArr(arr.filter((_, x) => x !== i))}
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
                                const a = [...arr];
                                a[i] = val;
                                setArr(a);
                              }}
                              mediaItems={data.media}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Efek Transisi Slide
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                      {HERO_TRANSITION_LIST.map((opt) => {
                        const active = (infoDraft.heroTransition || 'fade') === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setInfoDraft({ ...infoDraft, heroTransition: opt.id })}
                            className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                              active
                                ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{opt.name}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="flex flex-wrap gap-4">
                      {([
                        { key: 'heroAutoplay', label: 'Putar Otomatis' },
                        { key: 'heroShowArrows', label: 'Panah' },
                        { key: 'heroShowDots', label: 'Titik' },
                      ] as const).map((t) => (
                        <label
                          key={t.key}
                          className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(infoDraft[t.key])}
                            onChange={(e) => setInfoDraft({ ...infoDraft, [t.key]: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 accent-blue-700"
                          />
                          <span>{t.label}</span>
                        </label>
                      ))}
                    </div>
                    <div>
                      <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        <span>Jeda Antar Slide</span>
                        <span className="tabular-nums">{infoDraft.heroInterval} detik</span>
                      </label>
                      <input
                        type="range"
                        min={2}
                        max={30}
                        step={1}
                        value={infoDraft.heroInterval}
                        onChange={(e) => setInfoDraft({ ...infoDraft, heroInterval: Number(e.target.value) })}
                        className="w-full accent-blue-700 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      NPSN
                    </label>
                    <input
                      type="text"
                      value={infoDraft.npsn}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, npsn: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Akreditasi
                    </label>
                    <input
                      type="text"
                      value={infoDraft.accreditation}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, accreditation: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Tahun Berdiri
                    </label>
                    <input
                      type="text"
                      value={infoDraft.foundedYear}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, foundedYear: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nama Kepala Sekolah
                    </label>
                    <input
                      type="text"
                      value={infoDraft.principalName}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, principalName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Statistik Siswa
                    </label>
                    <input
                      type="text"
                      value={infoDraft.statStudents}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, statStudents: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Serapan Industri
                    </label>
                    <input
                      type="text"
                      value={infoDraft.statEmployment}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, statEmployment: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mitra Industri
                    </label>
                    <input
                      type="text"
                      value={infoDraft.statPartners}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, statPartners: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Jumlah Program
                    </label>
                    <input
                      type="text"
                      value={infoDraft.statMajorsCount}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, statMajorsCount: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
                    />
                  </div>
                </div>

                <RichTextEditor
                  label="Sambutan Kepala Sekolah"
                  value={infoDraft.principalMessageHtml}
                  onChange={(html) =>
                    setInfoDraft({ ...infoDraft, principalMessageHtml: html })
                  }
                  mediaItems={data.media}
                />

                <RichTextEditor
                  label="Visi Sekolah"
                  value={infoDraft.visionHtml}
                  onChange={(html) =>
                    setInfoDraft({ ...infoDraft, visionHtml: html })
                  }
                  minHeightClass="min-h-[140px]"
                  mediaItems={data.media}
                />

                <RichTextEditor
                  label="Misi Sekolah"
                  value={infoDraft.missionHtml}
                  onChange={(html) =>
                    setInfoDraft({ ...infoDraft, missionHtml: html })
                  }
                  minHeightClass="min-h-[160px]"
                  mediaItems={data.media}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Alamat Lengkap
                    </label>
                    <input
                      type="text"
                      value={infoDraft.address}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, address: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Status PPDB
                    </label>
                    <input
                      type="text"
                      value={infoDraft.ppdbStatus}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, ppdbStatus: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Telepon
                    </label>
                    <input
                      type="text"
                      value={infoDraft.phone}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, phone: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Resmi
                    </label>
                    <input
                      type="email"
                      value={infoDraft.email}
                      onChange={(e) =>
                        setInfoDraft({ ...infoDraft, email: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'sections' && (
            <SectionsManagerTab
              sections={data.sections}
              onSaveSections={handleSaveSections}
              onDeleteSection={handleDeleteSection}
            />
          )}

          {activeTab === 'majors' && (
            <MajorsManagerTab
              majors={data.majors}
              mediaItems={data.media}
              config={data.config}
              saving={saving}
              onUpdateConfigPatch={handleUpdateAppearancePatch}
              onSaveMajor={handleSaveMajor}
              onDeleteMajor={handleDeleteMajor}
              onReorderMajors={handleReorderMajors}
            />
          )}

          {activeTab === 'news' && (
            <NewsManagerTab
              news={data.news}
              mediaItems={data.media}
              config={data.config}
              saving={saving}
              onUpdateConfigPatch={handleUpdateAppearancePatch}
              onSaveNews={handleSaveNews}
              onDeleteNews={handleDeleteNews}
              onReorderNews={handleReorderNews}
            />
          )}

          {activeTab === 'videos' && (
            <VideosManagerTab
              videos={data.videos}
              mediaItems={data.media}
              config={data.config}
              saving={saving}
              onUpdateConfigPatch={handleUpdateAppearancePatch}
              onSaveVideo={handleSaveVideo}
              onDeleteVideo={handleDeleteVideo}
              onReorderVideos={handleReorderVideos}
            />
          )}

          {activeTab === 'activities' && (
            <ActivitiesManagerTab
              activities={data.activities}
              mediaItems={data.media}
              config={data.config}
              saving={saving}
              onUpdateConfigPatch={handleUpdateAppearancePatch}
              onSaveActivity={handleSaveActivity}
              onDeleteActivity={handleDeleteActivity}
              onReorderActivities={handleReorderActivities}
            />
          )}

          {activeTab === 'teachers' && (
            <TeachersManagerTab
              teachers={data.teachers}
              mediaItems={data.media}
              config={data.config}
              saving={saving}
              onUpdateConfigPatch={handleUpdateAppearancePatch}
              onSaveTeacher={handleSaveTeacher}
              onDeleteTeacher={handleDeleteTeacher}
              onReorderTeachers={handleReorderTeachers}
            />
          )}

          {activeTab === 'storage' && (
            <AdminStorageTab
              media={data.media}
              activeDriver={activeDriver}
              isCloudAuthenticated={isCloudAuthenticated}
              isServerAuthenticated={serverAuthenticated}
              onSaveMedia={handleSaveMedia}
              onServerMediaUploaded={handleServerMediaUploaded}
              onDeleteMedia={handleDeleteMedia}
            />
          )}

          {activeTab === 'database' && (
            <AdminDatabaseTab
              status={serverStatus}
              serverAuthenticated={serverAuthenticated}
              currentData={data}
              onServerAuthenticated={refreshServerAuth}
              onDatabaseSwitched={(nextStatus, nextData) => {
                setServerStatus(nextStatus);
                onUpdateDbStatus(nextStatus);
                if (nextStatus.driver !== 'firestore' && nextData) {
                  onUpdateData(nextData, 'server');
                }
                showStatus(
                  `Mesin database dialihkan ke ${nextStatus.driver.toUpperCase()}.`
                );
              }}
            />
          )}

          {activeTab === 'appearance' && (
            <AdminAppearanceTab
              config={data.config}
              saving={saving}
              onUpdateConfigPatch={handleUpdateAppearancePatch}
              onPreviewSite={onNavigatePublic}
            />
          )}

          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Kotak Masuk Konsultasi PPDB
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Daftar pertanyaan pendaftaran yang dikirim oleh calon siswa atau orang tua.
                </p>
              </div>

              {!isLiveAuthorized ? (
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-600 dark:text-slate-400">
                  {isServerDbMode
                    ? 'Masuk dengan password admin server untuk mengelola daftar pertanyaan PPDB.'
                    : 'Masuk dengan akun Google Admin untuk membaca, memperbarui, atau menghapus data pertanyaan PPDB yang tersimpan secara aman di Firestore.'}
                </div>
              ) : loadingInquiries ? (
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-600 dark:text-slate-400">
                  Memuat daftar pesan masuk...
                </div>
              ) : inquiries.length === 0 ? (
                <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center text-sm text-slate-500 dark:text-slate-400">
                  Belum ada pertanyaan PPDB yang masuk.
                </div>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {inq.targetMajor} · {inq.createdAt}
                        </p>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {inq.studentName} ({inq.phone} · {inq.email})
                        </p>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {inq.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Status pesan dari ${inq.studentName}`}
                          value={inq.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as PpdbInquiry['status'];
                            if (isServerDbMode) {
                              await updateInquiryStatusOnServer(inq.id, nextStatus);
                            } else {
                              await updateInquiryStatusInFirestore(inq.id, nextStatus);
                            }
                            setInquiries((prev) =>
                              prev.map((item) =>
                                item.id === inq.id ? { ...item, status: nextStatus } : item
                              )
                            );
                          }}
                          className="px-3 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        >
                          <option value="baru">Baru</option>
                          <option value="diproses">Diproses</option>
                          <option value="selesai">Selesai</option>
                        </select>
                        <button
                          type="button"
                          aria-label={`Hapus pesan dari ${inq.studentName}`}
                          onClick={async () => {
                            if (isServerDbMode) {
                              await deleteInquiryFromServer(inq.id);
                            } else {
                              await deleteInquiryFromFirestore(inq.id);
                            }
                            setInquiries((prev) =>
                              prev.filter((item) => item.id !== inq.id)
                            );
                            showStatus('Pesan konsultasi PPDB dihapus.');
                          }}
                          className="p-2 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                          title="Hapus pesan"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  </div>
  );
}
