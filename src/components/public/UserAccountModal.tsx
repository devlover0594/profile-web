import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  GraduationCap,
  Inbox,
  LogIn,
  LogOut,
  Newspaper,
  Settings,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { useFirebaseAuth } from '../../lib/authContext';
import { loadMyInquiriesFromFirestore } from '../../lib/userService';
import {
  AccountType,
  Major,
  NewsArticle,
  PpdbInquiry,
} from '../../types/school';

interface UserAccountModalProps {
  theme: ThemeConceptMeta;
  majors: Major[];
  news: NewsArticle[];
  onClose: () => void;
  onSelectMajor: (major: Major) => void;
  onSelectNews: (article: NewsArticle) => void;
  onOpenPpdb: (majorName?: string) => void;
}

type AccountTab = 'profile' | 'saved' | 'inquiries';

const ACCOUNT_TYPE_LABELS: { value: AccountType; label: string }[] = [
  { value: 'calon-siswa', label: 'Calon Siswa' },
  { value: 'orang-tua', label: 'Orang Tua / Wali' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'umum', label: 'Masyarakat Umum' },
];

export function UserAccountModal({
  theme,
  majors,
  news,
  onClose,
  onSelectMajor,
  onSelectNews,
  onOpenPpdb,
}: UserAccountModalProps) {
  const {
    authReady,
    user,
    profile,
    profileLoading,
    authError,
    clearAuthError,
    signIn,
    signOut,
    saveProfile,
    toggleSavedMajor,
    toggleSavedNews,
  } = useFirebaseAuth();

  const [activeTab, setActiveTab] = useState<AccountTab>('profile');
  const [signingIn, setSigningIn] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('calon-siswa');
  const [preferredMajor, setPreferredMajor] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const [myInquiries, setMyInquiries] = useState<PpdbInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setAccountType(profile.accountType);
      setPreferredMajor(profile.preferredMajor);
    }
  }, [profile]);

  useEffect(() => {
    if (
      activeTab === 'inquiries' &&
      authReady &&
      user &&
      user.emailVerified
    ) {
      setLoadingInquiries(true);
      loadMyInquiriesFromFirestore(user.uid)
        .then(setMyInquiries)
        .catch(() => setMyInquiries([]))
        .finally(() => setLoadingInquiries(false));
    }
  }, [activeTab, authReady, user]);

  const handleGoogleSignIn = async () => {
    clearAuthError();
    setSigningIn(true);
    try {
      await signIn();
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setSaveMessage('');
    try {
      await saveProfile({
        displayName,
        accountType,
        preferredMajor,
      });
      setSaveMessage('Profil akun berhasil disimpan ke Firestore.');
      window.setTimeout(() => setSaveMessage(''), 3000);
    } catch {
      setSaveMessage('Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const savedMajors = majors.filter((m) =>
    profile?.savedMajorIds.includes(m.id)
  );
  const savedArticles = news.filter((n) =>
    profile?.savedNewsIds.includes(n.id)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Akun Pengguna Sekolah"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative ${
          theme.isDark
            ? 'bg-[#131C2B] text-[#F1F5F9] border border-slate-700 rounded-2xl'
            : 'bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-current/10">
          <div>
            <h3 className={`text-xl sm:text-2xl font-bold ${theme.headingFontClass}`}>
              {user ? 'Akun Pengunjung & Calon Siswa' : 'Masuk ke Portal Sekolah'}
            </h3>
            <p className={`text-xs mt-1 ${theme.textMuted}`}>
              {user
                ? 'Data profil, bookmark, dan riwayat konsultasi tersimpan aman di akun Anda.'
                : 'Gunakan akun Google untuk menyimpan jurusan favorit dan memantau status PPDB.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup jendela akun"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/10 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {!authReady ? (
          <div className="py-10 text-center text-sm opacity-75">
            Memeriksa status autentikasi...
          </div>
        ) : !user ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="p-4 rounded-xl bg-black/5 space-y-1.5">
                <GraduationCap className="w-4 h-4 opacity-80" aria-hidden="true" />
                <p className="font-semibold text-xs">Simpan Kejuruan</p>
                <p className={`text-xs ${theme.textMuted}`}>
                  Tandai program keahlian yang diminati untuk dibandingkan nanti.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-black/5 space-y-1.5">
                <Bookmark className="w-4 h-4 opacity-80" aria-hidden="true" />
                <p className="font-semibold text-xs">Bookmark Berita</p>
                <p className={`text-xs ${theme.textMuted}`}>
                  Simpan pengumuman dan artikel sekolah penting ke akun Anda.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-black/5 space-y-1.5">
                <Inbox className="w-4 h-4 opacity-80" aria-hidden="true" />
                <p className="font-semibold text-xs">Pantau Status PPDB</p>
                <p className={`text-xs ${theme.textMuted}`}>
                  Lihat progres tindak lanjut formulir konsultasi PPDB Anda.
                </p>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                {authError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2.5 text-sm font-medium cursor-pointer ${theme.buttonSecondaryClass}`}
              >
                Nanti Saja
              </button>
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className={`px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${theme.buttonPrimaryClass}`}
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{signingIn ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Authenticated User Summary */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-black/5">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={profile?.displayName || user.displayName || 'Foto Profil'}
                    className="w-11 h-11 rounded-full object-cover border border-current/15 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-black/10 flex items-center justify-center shrink-0">
                    <UserIcon className="w-5 h-5" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">
                    {profile?.displayName || user.displayName || 'Pengguna Google'}
                  </p>
                  <p className={`text-xs truncate ${theme.textMuted}`}>
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={signOut}
                  className={`px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${theme.buttonSecondaryClass}`}
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                {authError}
              </div>
            )}

            {/* Account Modal Tabs */}
            <div
              role="tablist"
              aria-label="Menu akun pengguna"
              className="flex flex-wrap gap-2 border-b border-current/10 pb-3"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'profile'}
                onClick={() => setActiveTab('profile')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'profile'
                    ? theme.buttonPrimaryClass
                    : theme.buttonSecondaryClass
                }`}
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Profil Saya</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'saved'}
                onClick={() => setActiveTab('saved')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'saved'
                    ? theme.buttonPrimaryClass
                    : theme.buttonSecondaryClass
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Tersimpan ({savedMajors.length + savedArticles.length})
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'inquiries'}
                onClick={() => setActiveTab('inquiries')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'inquiries'
                    ? theme.buttonPrimaryClass
                    : theme.buttonSecondaryClass
                }`}
              >
                <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Riwayat PPDB</span>
              </button>
            </div>

            {/* Tab Panels */}
            {profileLoading ? (
              <p className="py-8 text-center text-sm opacity-75">
                Menyelaraskan data profil...
              </p>
            ) : activeTab === 'profile' ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label
                    htmlFor="user-display-name"
                    className="block text-xs font-semibold mb-1.5"
                  >
                    Nama Tampilan
                  </label>
                  <input
                    id="user-display-name"
                    type="text"
                    required
                    maxLength={120}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="user-account-type"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      Peran / Status Pengunjung
                    </label>
                    <select
                      id="user-account-type"
                      value={accountType}
                      onChange={(e) =>
                        setAccountType(e.target.value as AccountType)
                      }
                      className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
                    >
                      {ACCOUNT_TYPE_LABELS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="user-preferred-major"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      Minat Program Kejuruan
                    </label>
                    <select
                      id="user-preferred-major"
                      value={preferredMajor}
                      onChange={(e) => setPreferredMajor(e.target.value)}
                      className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
                    >
                      <option value="">Belum memilih jurusan</option>
                      {majors.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.code} — {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {saveMessage && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{saveMessage}</span>
                  </p>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className={`px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 ${theme.buttonPrimaryClass}`}
                  >
                    {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
                  </button>
                </div>
              </form>
            ) : activeTab === 'saved' ? (
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 opacity-75">
                    <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Program Kejuruan Tersimpan ({savedMajors.length})</span>
                  </h4>
                  {savedMajors.length === 0 ? (
                    <p className={`text-xs p-4 rounded-xl bg-black/5 ${theme.textMuted}`}>
                      Belum ada kejuruan yang disimpan. Buka detail kejuruan mana saja
                      lalu klik &ldquo;Simpan Jurusan&rdquo;.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {savedMajors.map((m) => (
                        <div
                          key={m.id}
                          className="p-3 rounded-xl bg-black/5 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectMajor(m);
                            }}
                            className="text-left min-w-0 flex-1 cursor-pointer hover:underline"
                          >
                            <p className="text-sm font-semibold truncate">
                              {m.code} — {m.name}
                            </p>
                            <p className={`text-xs truncate ${theme.textMuted}`}>
                              Kuota {m.quota} siswa · {m.headOfProgram}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus ${m.name} dari tersimpan`}
                            onClick={() => toggleSavedMajor(m.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 opacity-75">
                    <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Berita Tersimpan ({savedArticles.length})</span>
                  </h4>
                  {savedArticles.length === 0 ? (
                    <p className={`text-xs p-4 rounded-xl bg-black/5 ${theme.textMuted}`}>
                      Belum ada berita yang disimpan. Buka artikel berita lalu klik
                      &ldquo;Simpan Berita&rdquo;.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {savedArticles.map((art) => (
                        <div
                          key={art.id}
                          className="p-3 rounded-xl bg-black/5 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectNews(art);
                            }}
                            className="text-left min-w-0 flex-1 cursor-pointer hover:underline"
                          >
                            <p className="text-sm font-semibold truncate">
                              {art.title}
                            </p>
                            <p className={`text-xs truncate ${theme.textMuted}`}>
                              {art.category} · {art.publishedDate}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus ${art.title} dari tersimpan`}
                            onClick={() => toggleSavedNews(art.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {loadingInquiries ? (
                  <p className="py-6 text-center text-xs opacity-75">
                    Memuat riwayat konsultasi PPDB...
                  </p>
                ) : myInquiries.length === 0 ? (
                  <div className="p-5 rounded-xl bg-black/5 text-center space-y-3">
                    <p className={`text-xs ${theme.textMuted}`}>
                      Anda belum mengirimkan konsultasi PPDB saat masuk dengan akun ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPpdb(preferredMajor || undefined);
                      }}
                      className={`px-4 py-2 text-xs font-semibold cursor-pointer ${theme.buttonPrimaryClass}`}
                    >
                      Kirim Konsultasi PPDB Sekarang
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-4 rounded-xl bg-black/5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold">{inq.targetMajor}</p>
                          <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-black/10">
                            {inq.status}
                          </span>
                        </div>
                        <p className={`text-xs ${theme.textMuted}`}>
                          Dikirim: {inq.createdAt} · Ref: {inq.id}
                        </p>
                        <p className="text-xs leading-relaxed opacity-90">
                          {inq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
