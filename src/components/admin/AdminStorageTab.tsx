import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Plus,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  BUILTIN_MEDIA_ASSETS,
  compressImageForLocalPreview,
  detectMediaKind,
  formatBytes,
  uploadMediaToStorage,
} from '../../lib/mediaService';
import { uploadMediaToServer } from '../../lib/serverApi';
import type { DatabaseDriver, MediaItem, MediaKind } from '../../types/school';

interface AdminStorageTabProps {
  media: MediaItem[];
  activeDriver: DatabaseDriver;
  isCloudAuthenticated: boolean;
  isServerAuthenticated: boolean;
  onSaveMedia: (item: MediaItem) => Promise<void>;
  onServerMediaUploaded: (item: MediaItem) => void;
  onDeleteMedia: (item: MediaItem) => Promise<void>;
}

export function AdminStorageTab({
  media,
  activeDriver,
  isCloudAuthenticated,
  isServerAuthenticated,
  onSaveMedia,
  onServerMediaUploaded,
  onDeleteMedia,
}: AdminStorageTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [filterKind, setFilterKind] = useState<'all' | MediaKind>('all');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // External URL registration form
  const [extName, setExtName] = useState('');
  const [extKind, setExtKind] = useState<MediaKind>('image');
  const [extUrl, setExtUrl] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const processFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setUploading(true);
    setUploadError('');
    setUploadStatus('');
    setUploadProgress(5);

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const kind = detectMediaKind(file);
        const itemId = `med_${Date.now().toString(36)}_${Math.random()
          .toString(36)
          .slice(2, 6)}`;

        setUploadStatus(`Mengunggah (${i + 1}/${fileArray.length}): ${file.name}...`);

        if (activeDriver !== 'firestore' && isServerAuthenticated) {
          setUploadProgress(35);
          const item = await uploadMediaToServer(file);
          setUploadProgress(100);
          onServerMediaUploaded(item);
        } else if (activeDriver === 'firestore' && isCloudAuthenticated) {
          try {
            const uploaded = await uploadMediaToStorage(file, (pct) => {
              setUploadProgress(pct);
            });
            await onSaveMedia({
              id: itemId,
              name: file.name,
              kind,
              url: uploaded.url,
              storagePath: uploaded.storagePath,
              mimeType: file.type || 'application/octet-stream',
              sizeBytes: file.size,
              createdAt: new Date().toLocaleDateString('id-ID'),
            });
          } catch (storageErr) {
            const msg =
              storageErr instanceof Error ? storageErr.message : String(storageErr);
            setUploadError(
              `Gagal mengunggah "${file.name}" ke Firebase Storage (${msg}). Pastikan aturan Firebase Storage aktif di konsol Firebase, atau daftarkan tautan URL media di formulir bawah.`
            );
          }
        } else {
          // Local preview mode: compress images safely for browser preview
          if (kind !== 'image') {
            setUploadError(
              `Berkas non-gambar "${file.name}" memerlukan mode Cloud/Server atau tautan URL eksternal.`
            );
            continue;
          }
          const dataUrl = await compressImageForLocalPreview(file);
          setUploadProgress(100);
          await onSaveMedia({
            id: itemId,
            name: file.name,
            kind: 'image',
            url: dataUrl,
            storagePath: '',
            mimeType: 'image/webp',
            sizeBytes: file.size,
            createdAt: new Date().toLocaleDateString('id-ID'),
          });
        }
      }
      setUploadStatus('Proses unggah media selesai.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddExternalUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    if (!extName.trim() || !extUrl.trim()) {
      setUploadError('Nama media dan tautan URL wajib diisi.');
      return;
    }
    const cleanUrl = extUrl.trim();
    const detected = extKind || detectMediaKind(cleanUrl);
    await onSaveMedia({
      id: `med_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name: extName.trim(),
      kind: detected,
      url: cleanUrl,
      storagePath: '',
      mimeType: detected === 'video' ? 'video/mp4' : detected === 'image' ? 'image/jpeg' : 'application/pdf',
      sizeBytes: 0,
      createdAt: new Date().toLocaleDateString('id-ID'),
    });
    setExtName('');
    setExtUrl('');
  };

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const filteredMedia =
    filterKind === 'all' ? media : media.filter((m) => m.kind === filterKind);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Storage & File Manager Media
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Unggah gambar, video, atau dokumen ke Storage atau daftarkan URL media agar
          langsung tersedia di menu dropdown seluruh konten website.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.length) {
            processFiles(e.dataTransfer.files);
          }
        }}
        className={`p-8 border-2 border-dashed rounded-2xl text-center transition-colors ${
          dragOver
            ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.doc,.docx"
          onChange={(e) => {
            if (e.target.files?.length) {
              processFiles(e.target.files);
            }
          }}
          className="hidden"
        />
        <UploadCloud
          className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Seret & lepas berkas di sini, atau pilih dari perangkat
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Mendukung JPG, PNG, WebP, MP4, WebM, dan PDF.{' '}
          {activeDriver !== 'firestore' && isServerAuthenticated
            ? '(Tersimpan langsung ke folder /uploads di Docker / Server Anda)'
            : activeDriver === 'firestore' && isCloudAuthenticated
              ? '(Tersimpan langsung ke Firebase Storage)'
              : '(Mode Pratinjau Lokal mengompres gambar ke penyimpanan peramban)'}
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 px-5 py-2.5 text-xs sm:text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{uploading ? 'Mengunggah...' : 'Pilih Berkas Media'}</span>
        </button>

        {uploading && (
          <div className="mt-4 max-w-md mx-auto space-y-1.5">
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {uploadStatus} ({uploadProgress}%)
            </p>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {uploadError}
        </div>
      )}

      {!uploading && uploadStatus && !uploadError && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300">
          {uploadStatus}
        </div>
      )}

      {/* Register External URL Media */}
      <form
        onSubmit={handleAddExternalUrl}
        className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4"
      >
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Daftarkan Media dari Tautan URL Eksternal
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama Media
            </label>
            <input
              type="text"
              value={extName}
              onChange={(e) => setExtName(e.target.value)}
              placeholder="Contoh: Banner LKS 2026"
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tipe
            </label>
            <select
              value={extKind}
              onChange={(e) => setExtKind(e.target.value as MediaKind)}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="image">Gambar</option>
              <option value="video">Video</option>
              <option value="document">Dokumen</option>
            </select>
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              URL Media
            </label>
            <input
              type="text"
              value={extUrl}
              onChange={(e) => setExtUrl(e.target.value)}
              placeholder="https://... atau /src/assets/..."
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 cursor-pointer"
            >
              Simpan Media
            </button>
          </div>
        </div>
      </form>

      {/* Uploaded Media Library */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FolderOpen className="w-4 h-4" aria-hidden="true" />
            <span>Pustaka Media Terunggah ({media.length})</span>
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'image', label: 'Gambar' },
                { id: 'video', label: 'Video' },
                { id: 'document', label: 'Dokumen' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterKind(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  filterKind === tab.id
                    ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredMedia.length === 0 ? (
          <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada berkas media pada kategori ini. Unggah file atau daftarkan URL
            di atas agar muncul di dropdown seluruh editor konten.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedia.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-950 flex items-center justify-center overflow-hidden">
                    {item.kind === 'image' ? (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : item.kind === 'video' ? (
                      <Film
                        className="w-10 h-10 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <FileText
                        className="w-10 h-10 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="p-3.5 space-y-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.kind.toUpperCase()} · {formatBytes(item.sizeBytes)}
                    </p>
                  </div>
                </div>
                <div className="px-3.5 pb-3.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(item.id, item.url)}
                    className="flex-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin URL</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus media ${item.name}`}
                    onClick={() => onDeleteMedia(item)}
                    className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Built-in Campus Assets */}
      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Aset Foto Kampus Bawaan ({BUILTIN_MEDIA_ASSETS.length})</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {BUILTIN_MEDIA_ASSETS.map((asset) => (
            <div
              key={asset.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={asset.url}
                  alt={asset.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2">
                <p className="text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate">
                  {asset.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
