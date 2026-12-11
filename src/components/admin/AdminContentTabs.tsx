import React, { useRef, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { BUILTIN_MEDIA_ASSETS } from '../../lib/mediaService';
import {
  ActivityItem,
  HomeSection,
  Major,
  MediaItem,
  MediaKind,
  NewsArticle,
  SectionKind,
  SiteConfig,
  Teacher,
  TeachersLayout,
  VideoItem,
} from '../../types/school';
import { CardLayout as CardLayoutType } from '../../types/school';
import { parseVideoEmbedUrl } from '../../utils/contentHelpers';
import { RichTextEditor } from './RichTextEditor';
import { SortableList } from './SortableList';

const SECTION_KIND_OPTIONS: { value: SectionKind; label: string }[] = [
  { value: 'hero', label: 'Hero / Banner Utama' },
  { value: 'profile', label: 'Profil, Sambutan & Visi Misi' },
  { value: 'majors', label: 'Program Kejuruan' },
  { value: 'news', label: 'Berita & Pengumuman' },
  { value: 'videos', label: 'Galeri Video' },
  { value: 'activities', label: 'Kegiatan & Ekstrakurikuler' },
  { value: 'teachers', label: 'Guru & Staf' },
  { value: 'contact', label: 'Kontak & PPDB' },
];

const TEACHERS_LAYOUT_OPTIONS: { value: TeachersLayout; label: string; description: string }[] = [
  { value: 'grid', label: 'Grid', description: 'Kisi kartu foto rapi, responsif 2–4 kolom.' },
  { value: 'coverflow', label: 'Cover Flow', description: 'Kartu 3D berputar, kartu tengah jadi fokus.' },
  { value: 'preview', label: 'Preview', description: 'Sorotan besar + galeri thumbnail untuk memilih.' },
  { value: 'carousel', label: 'Carousel', description: 'Rel geser horizontal dengan snap.' },
  { value: 'list', label: 'Daftar', description: 'Baris ringkas foto + nama + jabatan.' },
];

const CARD_LAYOUT_OPTIONS: { value: CardLayoutType; label: string; description: string }[] = [
  { value: 'grid', label: 'Grid', description: 'Kisi kartu rapi & responsif.' },
  { value: 'carousel', label: 'Carousel', description: 'Rel geser horizontal dengan snap.' },
  { value: 'coverflow', label: 'Cover Flow', description: 'Kartu 3D berputar, tengah jadi fokus.' },
  { value: 'spotlight', label: 'Spotlight', description: 'Sorotan besar + galeri thumbnail pilihan.' },
  { value: 'list', label: 'Daftar', description: 'Baris ringkas gambar + ringkasan.' },
];

function SectionLayoutPanel({
  title,
  hint,
  value,
  saving,
  onChange,
}: {
  title: string;
  hint: string;
  value: CardLayoutType;
  saving: boolean;
  onChange: (next: CardLayoutType) => void;
}) {
  return (
    <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
      <div>
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hint}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {CARD_LAYOUT_OPTIONS.map((opt) => {
          const active = (value || 'grid') === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={saving}
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={`text-left p-3 rounded-lg border transition-all cursor-pointer ${
                active
                  ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{opt.label}</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{opt.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MediaSelectField({
  label,
  value,
  onChange,
  mediaItems = [],
  acceptKind = 'image',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  mediaItems?: MediaItem[];
  acceptKind?: MediaKind;
  placeholder?: string;
}) {
  const uploadedMatches = mediaItems.filter((m) => m.kind === acceptKind);
  const builtinMatches =
    acceptKind === 'image' ? BUILTIN_MEDIA_ASSETS : ([] as MediaItem[]);
  const allOptions = [...uploadedMatches, ...builtinMatches];
  const matchedOption = allOptions.find((m) => m.url === value);

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        {acceptKind === 'image' && value && (
          <img
            src={value}
            alt="Pratinjau"
            className="w-12 h-9 rounded-md object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800"
          />
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder ||
            (acceptKind === 'video'
              ? 'https://youtube.com/... atau pilih dari Storage'
              : '/src/assets/images/... atau pilih dari Storage')
          }
          className="flex-1 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        />
        <select
          aria-label={`Pilih media dari Storage untuk ${label}`}
          value={matchedOption ? matchedOption.url : ''}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 sm:max-w-[230px] cursor-pointer"
        >
          <option value="">Pilih dari Storage / Aset...</option>
          {uploadedMatches.length > 0 && (
            <optgroup label="Storage / File Manager">
              {uploadedMatches.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.name}
                </option>
              ))}
            </optgroup>
          )}
          {builtinMatches.length > 0 && (
            <optgroup label="Aset Kampus Bawaan">
              {builtinMatches.map((p) => (
                <option key={p.id} value={p.url}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. SECTIONS CRUD & DRAG-DROP TAB                                           */
/* -------------------------------------------------------------------------- */

export function SectionsManagerTab({
  sections,
  onSaveSections,
  onDeleteSection,
}: {
  sections: HomeSection[];
  onSaveSections: (next: HomeSection[]) => Promise<void>;
  onDeleteSection: (id: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [draftKind, setDraftKind] = useState<SectionKind>('profile');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftVisible, setDraftVisible] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const sorted = [...sections].sort((a, b) => a.order - b.order);

  const toggleVisibility = async (sec: HomeSection) => {
    const next = sorted.map((s) =>
      s.id === sec.id ? { ...s, visible: !s.visible } : s
    );
    await onSaveSections(next);
  };

  const startCreate = () => {
    setFormError('');
    setEditingId(null);
    setCreatingNew(true);
    setDraftKind('profile');
    setDraftTitle('');
    setDraftSubtitle('');
    setDraftVisible(true);
  };

  const startEdit = (sec: HomeSection) => {
    setFormError('');
    setCreatingNew(false);
    setConfirmDeleteId(null);
    setEditingId(sec.id);
    setDraftKind(sec.kind);
    setDraftTitle(sec.title);
    setDraftSubtitle(sec.subtitle);
    setDraftVisible(sec.visible);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) {
      setFormError('Judul seksi wajib diisi.');
      return;
    }
    setFormError('');

    if (creatingNew) {
      const newSection: HomeSection = {
        id: `sec_${Date.now().toString(36)}`,
        kind: draftKind,
        title: draftTitle.trim(),
        subtitle: draftSubtitle.trim(),
        visible: draftVisible,
        order: sorted.length,
      };
      await onSaveSections([...sorted, newSection]);
      setCreatingNew(false);
      return;
    }

    if (!editingId) return;
    const next = sorted.map((s) =>
      s.id === editingId
        ? {
            ...s,
            kind: draftKind,
            title: draftTitle.trim(),
            subtitle: draftSubtitle.trim(),
            visible: draftVisible,
          }
        : s
    );
    await onSaveSections(next);
    setEditingId(null);
  };

  const renderSectionForm = (isNew: boolean) => (
    <form
      onSubmit={saveEdit}
      className="p-5 bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 rounded-xl space-y-4 shadow-sm"
    >
      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
        {isNew ? 'Tambah Seksi Halaman Baru' : 'Ubah Seksi Halaman'}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Tipe Konten Seksi
          </label>
          <select
            value={draftKind}
            onChange={(e) => setDraftKind(e.target.value as SectionKind)}
            className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {SECTION_KIND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end pb-1.5">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={draftVisible}
              onChange={(e) => setDraftVisible(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            <span>Tampilkan seksi di halaman publik</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Judul Seksi
        </label>
        <input
          type="text"
          required
          autoFocus
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="Contoh: Program Keahlian Unggulan"
          className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Subjudul / Keterangan
        </label>
        <input
          type="text"
          value={draftSubtitle}
          onChange={(e) => setDraftSubtitle(e.target.value)}
          placeholder="Keterangan singkat yang tampil di bawah judul seksi"
          className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        />
      </div>

      {formError && <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setCreatingNew(false);
          }}
          className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
        >
          {isNew ? 'Tambahkan Seksi' : 'Simpan Perubahan Seksi'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Susun & Kelola Seksi Halaman Depan
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tambah, ubah, hapus, sembunyikan, atau seret blok seksi untuk mengatur
            tampilan beranda publik.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="px-4 py-2 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Seksi</span>
        </button>
      </div>

      {creatingNew && renderSectionForm(true)}

      <SortableList
        items={sorted}
        getItemLabel={(s) => s.title}
        onReorder={onSaveSections}
        lockedItemId={editingId}
        renderItem={(sec, index) => (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                Posisi {index + 1} · Tipe: {sec.kind}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {sec.title}
              </p>
              {sec.subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {sec.subtitle}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`${sec.visible ? 'Sembunyikan' : 'Tampilkan'} seksi ${sec.title}`}
                onClick={() => toggleVisibility(sec)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center gap-1.5 cursor-pointer ${
                  sec.visible
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {sec.visible ? (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tampil</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tersembunyi</span>
                  </>
                )}
              </button>

              <button
                type="button"
                aria-label={`Ubah seksi ${sec.title}`}
                onClick={() =>
                  editingId === sec.id ? setEditingId(null) : startEdit(sec)
                }
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center gap-1 cursor-pointer ${
                  editingId === sec.id
                    ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{editingId === sec.id ? 'Tutup' : 'Ubah'}</span>
              </button>

              {sorted.length > 1 &&
                (confirmDeleteId === sec.id ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleteSection(sec.id);
                      setConfirmDeleteId(null);
                      if (editingId === sec.id) setEditingId(null);
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg cursor-pointer"
                  >
                    Konfirmasi Hapus
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={`Hapus seksi ${sec.title}`}
                    onClick={() => setConfirmDeleteId(sec.id)}
                    className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                ))}
            </div>
          </div>
        )}
        renderAfterItem={(sec) =>
          editingId === sec.id ? renderSectionForm(false) : null
        }
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. MAJORS (KEJURUAN) MANAGER TAB                                           */
/* -------------------------------------------------------------------------- */

export function MajorsManagerTab({
  majors,
  mediaItems,
  config,
  saving,
  onUpdateConfigPatch,
  onSaveMajor,
  onDeleteMajor,
  onReorderMajors,
}: {
  majors: Major[];
  mediaItems: MediaItem[];
  config: SiteConfig;
  saving: boolean;
  onUpdateConfigPatch: (patch: Partial<SiteConfig>, statusText?: string) => Promise<void>;
  onSaveMajor: (item: Major) => Promise<void>;
  onDeleteMajor: (id: string) => Promise<void>;
  onReorderMajors: (next: Major[]) => Promise<void>;
}) {
  const [editing, setEditing] = useState<Major | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const openForm = (item: Major) => {
    setErrorMsg('');
    setEditing(item);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const startNew = () => {
    openForm({
      id: `major_${Date.now().toString(36)}`,
      code: '',
      name: '',
      shortSummary: '',
      descriptionHtml: '<p>Jelaskan kompetensi keahlian dan fasilitas praktik di sini.</p>',
      imageUrl: BUILTIN_MEDIA_ASSETS[1].url,
      headOfProgram: '',
      careerProspects: '',
      quota: 72,
      order: majors.length,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.code.trim() || !editing.name.trim() || !editing.shortSummary.trim()) {
      setErrorMsg('Kode jurusan, nama jurusan, dan ringkasan singkat wajib diisi.');
      return;
    }
    setErrorMsg('');
    await onSaveMajor(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Kelola Program Kejuruan
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tambah, ubah, hapus, atau seret untuk mengurutkan program keahlian sekolah.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="px-4 py-2 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Kejuruan</span>
        </button>
      </div>

      <SectionLayoutPanel
        title="Tampilan & Efek Kartu Kejuruan"
        hint="Cara kartu program kejuruan ditampilkan di situs publik."
        value={config.majorsLayout}
        saving={saving}
        onChange={(next) => onUpdateConfigPatch({ majorsLayout: next }, `Tampilan kejuruan "${next}" diterapkan`)}
      />

      {editing && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {majors.some((m) => m.id === editing.id)
              ? `Ubah Kejuruan: ${editing.name}`
              : 'Program Kejuruan Baru'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kode Jurusan
              </label>
              <input
                type="text"
                value={editing.code}
                onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                placeholder="RPL / TKJ / DKV"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Program Keahlian
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Rekayasa Perangkat Lunak"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ketua Program
              </label>
              <input
                type="text"
                value={editing.headOfProgram}
                onChange={(e) =>
                  setEditing({ ...editing, headOfProgram: e.target.value })
                }
                placeholder="Nama Ketua Jurusan"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kuota Siswa
              </label>
              <input
                type="number"
                min={1}
                value={editing.quota}
                onChange={(e) =>
                  setEditing({ ...editing, quota: Number(e.target.value) || 36 })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Prospek Karir
              </label>
              <input
                type="text"
                value={editing.careerProspects}
                onChange={(e) =>
                  setEditing({ ...editing, careerProspects: e.target.value })
                }
                placeholder="Software Developer, QA, dll"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ringkasan Singkat
            </label>
            <textarea
              rows={2}
              value={editing.shortSummary}
              onChange={(e) =>
                setEditing({ ...editing, shortSummary: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <MediaSelectField
            label="Foto Laboratorium / Bengkel Kejuruan"
            value={editing.imageUrl}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            mediaItems={mediaItems}
          />

          <RichTextEditor
            label="Deskripsi Kurikulum Lengkap"
            value={editing.descriptionHtml}
            onChange={(html) => setEditing({ ...editing, descriptionHtml: html })}
            mediaItems={mediaItems}
          />

          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
            >
              Simpan Kejuruan
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={majors}
        getItemLabel={(m) => m.name}
        onReorder={onReorderMajors}
        renderItem={(m) => (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {m.code} · Kuota <span className="tabular-nums">{m.quota}</span> ·{' '}
                {m.headOfProgram}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {m.name}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Ubah kejuruan ${m.name}`}
                onClick={() => openForm({ ...m })}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ubah</span>
              </button>
              <button
                type="button"
                aria-label={`Hapus kejuruan ${m.name}`}
                onClick={() => onDeleteMajor(m.id)}
                className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. NEWS & HEADLINES MANAGER TAB                                            */
/* -------------------------------------------------------------------------- */

export function NewsManagerTab({
  news,
  mediaItems,
  config,
  saving,
  onUpdateConfigPatch,
  onSaveNews,
  onDeleteNews,
  onReorderNews,
}: {
  news: NewsArticle[];
  mediaItems: MediaItem[];
  config: SiteConfig;
  saving: boolean;
  onUpdateConfigPatch: (patch: Partial<SiteConfig>, statusText?: string) => Promise<void>;
  onSaveNews: (item: NewsArticle) => Promise<void>;
  onDeleteNews: (id: string) => Promise<void>;
  onReorderNews: (next: NewsArticle[]) => Promise<void>;
}) {
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const openForm = (item: NewsArticle) => {
    setErrorMsg('');
    setEditing(item);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const startNew = () => {
    openForm({
      id: `news_${Date.now().toString(36)}`,
      title: '',
      summary: '',
      contentHtml: '<p>Tulis isi berita selengkapnya di sini...</p>',
      category: 'Prestasi',
      author: 'Tim Humas Sekolah',
      publishedDate: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      readTime: '3 menit baca',
      imageUrl: BUILTIN_MEDIA_ASSETS[4].url,
      isHeadline: false,
      order: 0,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.summary.trim()) {
      setErrorMsg('Judul berita dan ringkasan wajib diisi.');
      return;
    }
    setErrorMsg('');
    await onSaveNews(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Berita & Headline Kampus
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tulis berita dengan teks editor lengkap, tandai berita sebagai Headline Utama,
            dan seret untuk mengatur prioritas tampil.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="px-4 py-2 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tulis Berita Baru</span>
        </button>
      </div>

      <SectionLayoutPanel
        title="Tampilan & Efek Berita"
        hint="Mode 'Grid' mempertahankan Headline Utama + kisi. Mode lain menampilkan hasil filter dalam tata letak alternatif."
        value={config.newsLayout}
        saving={saving}
        onChange={(next) => onUpdateConfigPatch({ newsLayout: next }, `Tampilan berita "${next}" diterapkan`)}
      />

      {editing && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {news.some((n) => n.id === editing.id)
                ? 'Sunting Berita'
                : 'Berita Baru'}
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isHeadline}
                onChange={(e) =>
                  setEditing({ ...editing, isHeadline: e.target.checked })
                }
                className="w-4 h-4 rounded"
              />
              <span>Jadikan Headline Utama</span>
            </label>
          </div>

          <div>
            <label
              htmlFor="news-title-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Judul Berita
            </label>
            <input
              id="news-title-input"
              type="text"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="Contoh: Siswa SMK Bakti Nusantara Juara Lomba..."
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Prestasi">Prestasi</option>
                <option value="Akademik">Akademik</option>
                <option value="Kemitraan">Kemitraan</option>
                <option value="Pengumuman">Pengumuman</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Penulis
              </label>
              <input
                type="text"
                value={editing.author}
                onChange={(e) =>
                  setEditing({ ...editing, author: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tanggal Terbit
              </label>
              <input
                type="text"
                value={editing.publishedDate}
                onChange={(e) =>
                  setEditing({ ...editing, publishedDate: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Estimasi Baca
              </label>
              <input
                type="text"
                value={editing.readTime}
                onChange={(e) =>
                  setEditing({ ...editing, readTime: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="news-summary-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Ringkasan Singkat (Tampil di Kartu Berita)
            </label>
            <textarea
              id="news-summary-input"
              rows={2}
              value={editing.summary}
              onChange={(e) =>
                setEditing({ ...editing, summary: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <MediaSelectField
            label="Foto Sampul Berita"
            value={editing.imageUrl}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            mediaItems={mediaItems}
          />

          <RichTextEditor
            label="Isi Artikel Berita"
            value={editing.contentHtml}
            onChange={(html) => setEditing({ ...editing, contentHtml: html })}
            minHeightClass="min-h-[260px]"
            mediaItems={mediaItems}
          />

          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
            >
              Terbitkan Berita
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={news}
        getItemLabel={(n) => n.title}
        onReorder={onReorderNews}
        renderItem={(n) => (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {n.isHeadline ? 'Headline Utama · ' : ''}
                {n.category} · {n.publishedDate} · {n.author}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {n.title}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Ubah berita ${n.title}`}
                onClick={() => openForm({ ...n })}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ubah</span>
              </button>
              <button
                type="button"
                aria-label={`Hapus berita ${n.title}`}
                onClick={() => onDeleteNews(n.id)}
                className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. VIDEOS MANAGER TAB                                                      */
/* -------------------------------------------------------------------------- */

export function VideosManagerTab({
  videos,
  mediaItems,
  config,
  saving,
  onUpdateConfigPatch,
  onSaveVideo,
  onDeleteVideo,
  onReorderVideos,
}: {
  videos: VideoItem[];
  mediaItems: MediaItem[];
  config: SiteConfig;
  saving: boolean;
  onUpdateConfigPatch: (patch: Partial<SiteConfig>, statusText?: string) => Promise<void>;
  onSaveVideo: (item: VideoItem) => Promise<void>;
  onDeleteVideo: (id: string) => Promise<void>;
  onReorderVideos: (next: VideoItem[]) => Promise<void>;
}) {
  const [editing, setEditing] = useState<VideoItem | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const openForm = (item: VideoItem) => {
    setErrorMsg('');
    setEditing(item);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const startNew = () => {
    openForm({
      id: `vid_${Date.now().toString(36)}`,
      title: '',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      thumbnailUrl: BUILTIN_MEDIA_ASSETS[0].url,
      duration: '03:45',
      category: 'Dokumentasi',
      order: videos.length,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.videoUrl.trim()) {
      setErrorMsg('Judul dan tautan video wajib diisi.');
      return;
    }
    setErrorMsg('');
    await onSaveVideo(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Galeri Video Sekolah
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tambahkan tautan video YouTube, Vimeo, MP4 langsung, atau pilih file video
            dari Storage.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="px-4 py-2 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Video</span>
        </button>
      </div>

      <SectionLayoutPanel
        title="Tampilan & Efek Galeri Video"
        hint="Cara kartu video ditampilkan. 'Spotlight' cocok untuk pemutar video + playlist."
        value={config.videosLayout}
        saving={saving}
        onChange={(next) => onUpdateConfigPatch({ videosLayout: next }, `Tampilan video "${next}" diterapkan`)}
      />

      {editing && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {videos.some((v) => v.id === editing.id)
              ? 'Ubah Entri Video'
              : 'Entri Video Baru'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Judul Video
              </label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Durasi
              </label>
              <input
                type="text"
                value={editing.duration}
                onChange={(e) =>
                  setEditing({ ...editing, duration: e.target.value })
                }
                placeholder="04:20"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <MediaSelectField
                label={`Tautan Video (${parseVideoEmbedUrl(editing.videoUrl).kind.toUpperCase()})`}
                value={editing.videoUrl}
                onChange={(url) => setEditing({ ...editing, videoUrl: url })}
                mediaItems={mediaItems}
                acceptKind="video"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <input
                type="text"
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Deskripsi Video
            </label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <MediaSelectField
            label="Gambar Poster / Thumbnail Video"
            value={editing.thumbnailUrl}
            onChange={(url) => setEditing({ ...editing, thumbnailUrl: url })}
            mediaItems={mediaItems}
          />

          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
            >
              Simpan Video
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={videos}
        getItemLabel={(v) => v.title}
        onReorder={onReorderVideos}
        renderItem={(v) => (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {v.category} · <span className="font-mono-tabular">{v.duration}</span>
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {v.title}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Ubah video ${v.title}`}
                onClick={() => openForm({ ...v })}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ubah</span>
              </button>
              <button
                type="button"
                aria-label={`Hapus video ${v.title}`}
                onClick={() => onDeleteVideo(v.id)}
                className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ACTIVITIES MANAGER TAB                                                  */
/* -------------------------------------------------------------------------- */

export function TeachersManagerTab({
  teachers,
  mediaItems,
  config,
  saving,
  onUpdateConfigPatch,
  onSaveTeacher,
  onDeleteTeacher,
  onReorderTeachers,
}: {
  teachers: Teacher[];
  mediaItems: MediaItem[];
  config: SiteConfig;
  saving: boolean;
  onUpdateConfigPatch: (patch: Partial<SiteConfig>, statusText?: string) => Promise<void>;
  onSaveTeacher: (item: Teacher) => Promise<void>;
  onDeleteTeacher: (id: string) => Promise<void>;
  onReorderTeachers: (next: Teacher[]) => Promise<void>;
}) {
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const openForm = (item: Teacher) => {
    setErrorMsg('');
    setEditing(item);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const startNew = () => {
    openForm({
      id: `tec_${Date.now().toString(36)}`,
      name: '',
      role: 'Guru Kejuruan',
      subject: '',
      education: 'S1 Pendidikan',
      photoUrl: BUILTIN_MEDIA_ASSETS[0].url,
      isStaff: false,
      order: teachers.length,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.role.trim()) {
      setErrorMsg('Nama dan jabatan/peran wajib diisi.');
      return;
    }
    setErrorMsg('');
    await onSaveTeacher(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Guru & Staf Sekolah
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Kelola daftar guru dan tenaga kependidikan yang ditampilkan pada laman web.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="px-4 py-2 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Guru / Staf</span>
        </button>
      </div>

      {/* Layout & effect picker for teacher cards */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Tampilan & Efek Kartu Guru</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pilih cara kartu guru/staf ditampilkan di situs publik. Efek animasi mengikuti pengaturan di tab Tampilan.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {TEACHERS_LAYOUT_OPTIONS.map((opt) => {
            const active = (config.teachersLayout || 'grid') === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={() => onUpdateConfigPatch({ teachersLayout: opt.value }, `Tampilan guru "${opt.label}" diterapkan`)}
                className={`text-left p-3 rounded-lg border transition-all cursor-pointer ${
                  active
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{opt.label}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{opt.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {editing && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {teachers.some((t) => t.id === editing.id)
              ? 'Ubah Guru / Staf'
              : 'Guru / Staf Baru'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Lengkap (beserta gelar)
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Jabatan / Peran
              </label>
              <input
                type="text"
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                placeholder="mis. Kepala Sekolah, Guru Produktif, Staf Tata Usaha"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Bidang Ajar / Tugas
              </label>
              <input
                type="text"
                value={editing.subject}
                onChange={(e) => setEditing({ ...editing, subject: e.target.value })}
                placeholder="mis. Pemrograman Web, Korespondensi, Keuangan"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Pendidikan Terakhir
              </label>
              <input
                type="text"
                value={editing.education}
                onChange={(e) => setEditing({ ...editing, education: e.target.value })}
                placeholder="mis. S1 Teknik Informatika"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={editing.isStaff}
              onChange={(e) => setEditing({ ...editing, isStaff: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700"
            />
            <span>Kategorikan sebagai <strong>Staf / Tenaga Kependidikan</strong> (jika tidak dicentang = Guru)</span>
          </label>

          <MediaSelectField
            label="Foto Guru / Staf"
            value={editing.photoUrl}
            onChange={(url) => setEditing({ ...editing, photoUrl: url })}
            mediaItems={mediaItems}
          />

          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
            >
              Simpan Guru / Staf
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={teachers}
        getItemLabel={(t) => t.name}
        onReorder={onReorderTeachers}
        renderItem={(t) => (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.isStaff ? 'Staf' : 'Guru'} · {t.role}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {t.name}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Ubah data ${t.name}`}
                onClick={() => openForm({ ...t })}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ubah</span>
              </button>
              <button
                type="button"
                aria-label={`Hapus ${t.name}`}
                onClick={() => onDeleteTeacher(t.id)}
                className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}

export function ActivitiesManagerTab({
  activities,
  mediaItems,
  config,
  saving,
  onUpdateConfigPatch,
  onSaveActivity,
  onDeleteActivity,
  onReorderActivities,
}: {
  activities: ActivityItem[];
  mediaItems: MediaItem[];
  config: SiteConfig;
  saving: boolean;
  onUpdateConfigPatch: (patch: Partial<SiteConfig>, statusText?: string) => Promise<void>;
  onSaveActivity: (item: ActivityItem) => Promise<void>;
  onDeleteActivity: (id: string) => Promise<void>;
  onReorderActivities: (next: ActivityItem[]) => Promise<void>;
}) {
  const [editing, setEditing] = useState<ActivityItem | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);

  const openForm = (item: ActivityItem) => {
    setErrorMsg('');
    setEditing(item);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const startNew = () => {
    openForm({
      id: `act_${Date.now().toString(36)}`,
      name: '',
      category: 'Sains & Teknologi',
      schedule: 'Setiap Jumat · 15.30 – 17.00 WIB',
      advisor: '',
      descriptionHtml: '<p>Jelaskan program latihan dan aktivitas siswa.</p>',
      imageUrl: BUILTIN_MEDIA_ASSETS[5].url,
      achievement: '',
      order: activities.length,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.advisor.trim()) {
      setErrorMsg('Nama kegiatan dan nama pembina wajib diisi.');
      return;
    }
    setErrorMsg('');
    await onSaveActivity(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Kegiatan & Ekstrakurikuler Sekolah
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Kelola daftar kegiatan kesiswaan, jadwal pembinaan, dan catatan prestasi.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="px-4 py-2 text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Kegiatan</span>
        </button>
      </div>

      <SectionLayoutPanel
        title="Tampilan & Efek Kartu Kegiatan"
        hint="Cara kartu kegiatan/ekstrakurikuler ditampilkan di situs publik."
        value={config.activitiesLayout}
        saving={saving}
        onChange={(next) => onUpdateConfigPatch({ activitiesLayout: next }, `Tampilan kegiatan "${next}" diterapkan`)}
      />

      {editing && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="p-6 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {activities.some((a) => a.id === editing.id)
              ? 'Ubah Kegiatan'
              : 'Kegiatan Baru'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Kegiatan / Ekstrakurikuler
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <input
                type="text"
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Jadwal
              </label>
              <input
                type="text"
                value={editing.schedule}
                onChange={(e) =>
                  setEditing({ ...editing, schedule: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Pembina
              </label>
              <input
                type="text"
                value={editing.advisor}
                onChange={(e) =>
                  setEditing({ ...editing, advisor: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Prestasi Terbaru
              </label>
              <input
                type="text"
                value={editing.achievement}
                onChange={(e) =>
                  setEditing({ ...editing, achievement: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <MediaSelectField
            label="Foto Dokumentasi Kegiatan"
            value={editing.imageUrl}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            mediaItems={mediaItems}
          />

          <RichTextEditor
            label="Deskripsi Lengkap Kegiatan"
            value={editing.descriptionHtml}
            onChange={(html) => setEditing({ ...editing, descriptionHtml: html })}
            mediaItems={mediaItems}
          />

          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
            >
              Simpan Kegiatan
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={activities}
        getItemLabel={(a) => a.name}
        onReorder={onReorderActivities}
        renderItem={(a) => (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {a.category} · {a.schedule}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {a.name}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Ubah kegiatan ${a.name}`}
                onClick={() => openForm({ ...a })}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ubah</span>
              </button>
              <button
                type="button"
                aria-label={`Hapus kegiatan ${a.name}`}
                onClick={() => onDeleteActivity(a.id)}
                className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
