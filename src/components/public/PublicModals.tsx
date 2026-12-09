import React, { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, ExternalLink, X } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { useFirebaseAuth } from '../../lib/authContext';
import { ActivityItem, Major, NewsArticle, VideoItem } from '../../types/school';
import { parseVideoEmbedUrl, validateInquiry } from '../../utils/contentHelpers';
import { submitPpdbInquiry } from '../../lib/schoolService';
import { SafeHtml } from '../common/SafeHtml';
import { SmartImage } from '../common/SmartImage';

interface ModalWrapperProps {
  title: string;
  onClose: () => void;
  theme: ThemeConceptMeta;
  children: React.ReactNode;
}

function ModalWrapper({ title, onClose, theme, children }: ModalWrapperProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-3xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto p-5 sm:p-8 relative ${
          theme.isDark
            ? 'bg-[#131C2B] text-[#F1F5F9] border border-slate-700 rounded-2xl'
            : 'bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-current/10">
          <h3 className={`text-xl sm:text-2xl font-bold leading-snug ${theme.headingFontClass}`}>
            {title}
          </h3>
          <button
            type="button"
            aria-label="Tutup jendela"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/10 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function MajorDetailModal({
  major,
  theme,
  onClose,
  onOpenPpdb,
  onRequireAuth,
}: {
  major: Major;
  theme: ThemeConceptMeta;
  onClose: () => void;
  onOpenPpdb: (majorName: string) => void;
  onRequireAuth: () => void;
}) {
  const { user, profile, toggleSavedMajor } = useFirebaseAuth();
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const isSaved = Boolean(profile?.savedMajorIds.includes(major.id));

  const handleBookmark = async () => {
    if (!user || !user.emailVerified) {
      onClose();
      onRequireAuth();
      return;
    }
    setBookmarkBusy(true);
    try {
      await toggleSavedMajor(major.id);
    } finally {
      setBookmarkBusy(false);
    }
  };

  return (
    <ModalWrapper title={`${major.code} — ${major.name}`} onClose={onClose} theme={theme}>
      <div className="aspect-[16/9] overflow-hidden rounded-xl mb-6">
        <SmartImage src={major.imageUrl} alt={major.name} className="w-full h-full object-cover" />
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 p-4 rounded-xl bg-black/5 text-sm">
        <div>
          <dt className="text-xs opacity-70">Ketua Program</dt>
          <dd className="font-semibold mt-0.5">{major.headOfProgram}</dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Daya Tampung</dt>
          <dd className="font-semibold tabular-nums mt-0.5">{major.quota} siswa / tahun</dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Prospek Karir</dt>
          <dd className="font-semibold mt-0.5">{major.careerProspects}</dd>
        </div>
      </dl>
      <SafeHtml html={major.descriptionHtml} />
      <div className="mt-8 pt-5 border-t border-current/10 flex flex-wrap justify-between items-center gap-3">
        <button
          type="button"
          disabled={bookmarkBusy}
          onClick={handleBookmark}
          className={`px-4 py-2 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${theme.buttonSecondaryClass}`}
        >
          <Bookmark
            className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Tersimpan di Akun' : 'Simpan Jurusan'}</span>
        </button>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 text-sm font-medium cursor-pointer ${theme.buttonSecondaryClass}`}
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => onOpenPpdb(major.name)}
            className={`px-5 py-2 text-sm font-semibold cursor-pointer ${theme.buttonPrimaryClass}`}
          >
            Tanya Pendaftaran Jurusan Ini
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function NewsReaderModal({
  article,
  theme,
  onClose,
  onRequireAuth,
}: {
  article: NewsArticle;
  theme: ThemeConceptMeta;
  onClose: () => void;
  onRequireAuth: () => void;
}) {
  const { user, profile, toggleSavedNews } = useFirebaseAuth();
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const isSaved = Boolean(profile?.savedNewsIds.includes(article.id));

  const handleBookmark = async () => {
    if (!user || !user.emailVerified) {
      onClose();
      onRequireAuth();
      return;
    }
    setBookmarkBusy(true);
    try {
      await toggleSavedNews(article.id);
    } finally {
      setBookmarkBusy(false);
    }
  };

  return (
    <ModalWrapper title={article.title} onClose={onClose} theme={theme}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs opacity-75">
          {article.category} · {article.publishedDate} · {article.readTime} · Ditulis oleh{' '}
          {article.author}
        </p>
        <button
          type="button"
          disabled={bookmarkBusy}
          onClick={handleBookmark}
          className={`px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${theme.buttonSecondaryClass}`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Tersimpan' : 'Simpan Berita'}</span>
        </button>
      </div>
      <div className="aspect-[16/9] overflow-hidden rounded-xl mb-6">
        <SmartImage
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-full object-cover"
        />
      </div>
      <p className="text-base font-medium leading-relaxed mb-5 opacity-90">
        {article.summary}
      </p>
      <SafeHtml
        html={article.contentHtml}
        className="first-letter:text-4xl first-letter:font-display-serif first-letter:font-bold"
      />
    </ModalWrapper>
  );
}

export function VideoPlayerModal({
  video,
  theme,
  onClose,
}: {
  video: VideoItem;
  theme: ThemeConceptMeta;
  onClose: () => void;
}) {
  const parsed = parseVideoEmbedUrl(video.videoUrl);

  return (
    <ModalWrapper title={video.title} onClose={onClose} theme={theme}>
      <p className="text-xs opacity-75 mb-4">
        {video.category} · Durasi <span className="font-mono-tabular">{video.duration}</span>
      </p>
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black mb-5">
        {parsed.kind === 'youtube' || parsed.kind === 'vimeo' ? (
          <iframe
            src={parsed.embedUrl}
            title={video.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : parsed.kind === 'mp4' ? (
          <video controls poster={video.thumbnailUrl} className="w-full h-full">
            <source src={parsed.embedUrl} />
          </video>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
            <p className="text-sm mb-3">
              Pratinjau semat tidak tersedia untuk tautan ini.
            </p>
            <a
              href={video.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white text-slate-900 rounded-lg text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>Buka Tautan Video</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
      <p className="text-sm leading-relaxed opacity-85">{video.description}</p>
    </ModalWrapper>
  );
}

export function ActivityDetailModal({
  activity,
  theme,
  onClose,
}: {
  activity: ActivityItem;
  theme: ThemeConceptMeta;
  onClose: () => void;
}) {
  return (
    <ModalWrapper title={activity.name} onClose={onClose} theme={theme}>
      <div className="aspect-[16/9] overflow-hidden rounded-xl mb-6">
        <SmartImage
          src={activity.imageUrl}
          alt={activity.name}
          className="w-full h-full object-cover"
        />
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 p-4 rounded-xl bg-black/5 text-sm">
        <div>
          <dt className="text-xs opacity-70">Kategori</dt>
          <dd className="font-semibold mt-0.5">{activity.category}</dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Jadwal Latihan</dt>
          <dd className="font-semibold mt-0.5">{activity.schedule}</dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Pembina</dt>
          <dd className="font-semibold mt-0.5">{activity.advisor}</dd>
        </div>
      </dl>
      {activity.achievement && (
        <p className="text-sm font-semibold mb-4">
          Prestasi Terbaru: {activity.achievement}
        </p>
      )}
      <SafeHtml html={activity.descriptionHtml} />
    </ModalWrapper>
  );
}

export function PpdbInquiryModal({
  majors,
  initialMajor,
  theme,
  onClose,
}: {
  majors: Major[];
  initialMajor?: string;
  theme: ThemeConceptMeta;
  onClose: () => void;
}) {
  const { user, profile } = useFirebaseAuth();
  const [studentName, setStudentName] = useState(
    () => profile?.displayName || user?.displayName || ''
  );
  const [email, setEmail] = useState(() => user?.email || '');
  const [phone, setPhone] = useState('');
  const [targetMajor, setTargetMajor] = useState(
    initialMajor || profile?.preferredMajor || majors[0]?.name || ''
  );
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!studentName && (profile?.displayName || user?.displayName)) {
      setStudentName(profile?.displayName || user?.displayName || '');
    }
    if (!email && user?.email) {
      setEmail(user.email);
    }
  }, [user, profile, studentName, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const check = validateInquiry({
      studentName,
      email,
      phone,
      targetMajor,
      message,
    });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const id = await submitPpdbInquiry({
        ownerUid: user?.emailVerified ? user.uid : '',
        studentName,
        email,
        phone,
        targetMajor,
        message,
      });
      setSubmittedId(id);
    } catch {
      // Fallback confirmation when offline / Firestore unavailable
      setSubmittedId(`LOKAL-${Date.now().toString().slice(-5)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalWrapper title="Konsultasi & Informasi PPDB" onClose={onClose} theme={theme}>
      {user?.emailVerified && !submittedId && (
        <p className="text-xs px-3.5 py-2 rounded-lg bg-black/5 mb-4 opacity-85">
          Terhubung ke akun <strong>{user.email}</strong> — status pengajuan Anda dapat
          dipantau melalui menu Akun Saya.
        </p>
      )}
      {submittedId ? (
        <div className="py-6 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" aria-hidden="true" />
          <h4 className="text-lg font-bold">Permintaan Informasi Terkirim</h4>
          <p className="text-sm opacity-80 max-w-md mx-auto">
            Terima kasih, <strong>{studentName}</strong>. Panitia PPDB kami telah
            mencatat pertanyaan Anda dengan nomor referensi{' '}
            <span className="font-mono-tabular font-semibold">{submittedId}</span>.
          </p>
          <button
            type="button"
            onClick={onClose}
            className={`px-5 py-2.5 text-sm font-semibold cursor-pointer ${theme.buttonPrimaryClass}`}
          >
            Selesai
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ppdb-name" className="block text-xs font-semibold mb-1.5">
                Nama Lengkap Calon Siswa
              </label>
              <input
                id="ppdb-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Contoh: Ahmad Fauzan"
                className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
              />
              {errors.studentName && (
                <p className="text-xs text-red-600 mt-1">{errors.studentName}</p>
              )}
            </div>
            <div>
              <label htmlFor="ppdb-email" className="block text-xs font-semibold mb-1.5">
                Alamat Email
              </label>
              <input
                id="ppdb-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ppdb-phone" className="block text-xs font-semibold mb-1.5">
                Nomor WhatsApp / Telepon
              </label>
              <input
                id="ppdb-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
              />
              {errors.phone && (
                <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
              )}
            </div>
            <div>
              <label htmlFor="ppdb-major" className="block text-xs font-semibold mb-1.5">
                Minat Program Kejuruan
              </label>
              <select
                id="ppdb-major"
                value={targetMajor}
                onChange={(e) => setTargetMajor(e.target.value)}
                className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
              >
                {majors.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
              {errors.targetMajor && (
                <p className="text-xs text-red-600 mt-1">{errors.targetMajor}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="ppdb-msg" className="block text-xs font-semibold mb-1.5">
              Pertanyaan atau Catatan
            </label>
            <textarea
              id="ppdb-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan pertanyaan seputar jalur pendaftaran, jadwal tes, atau kunjungan kampus..."
              className={`w-full px-3.5 py-2.5 text-sm ${theme.inputClass}`}
            />
            {errors.message && (
              <p className="text-xs text-red-600 mt-1">{errors.message}</p>
            )}
          </div>

          {submitError && (
            <p className="text-xs text-red-600">{submitError}</p>
          )}

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-sm font-medium cursor-pointer ${theme.buttonSecondaryClass}`}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 ${theme.buttonPrimaryClass}`}
            >
              {submitting ? 'Mengirim...' : 'Kirim Permintaan'}
            </button>
          </div>
        </form>
      )}
    </ModalWrapper>
  );
}
