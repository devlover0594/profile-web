import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { MediaItem, MediaKind } from '../types/school';
import { db, handleFirestoreError, OperationType, storage } from './firebase';

export const BUILTIN_MEDIA_ASSETS: MediaItem[] = [
  {
    id: 'builtin_hero_campus',
    name: 'Gedung Kampus Utama',
    kind: 'image',
    url: '/src/assets/images/hero_campus_architecture_1796741907123.jpg',
    storagePath: '',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'builtin_major_software',
    name: 'Lab Perangkat Lunak & Jaringan',
    kind: 'image',
    url: '/src/assets/images/major_software_lab_1796741909052.jpg',
    storagePath: '',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'builtin_major_robotics',
    name: 'Bengkel Robotika & Elektronika',
    kind: 'image',
    url: '/src/assets/images/major_robotics_engineering_1796741907176.jpg',
    storagePath: '',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'builtin_major_dkv',
    name: 'Studio Desain Komunikasi Visual',
    kind: 'image',
    url: '/src/assets/images/major_visual_design_1796741908333.jpg',
    storagePath: '',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'builtin_news_expo',
    name: 'Pameran Inovasi Vokasi',
    kind: 'image',
    url: '/src/assets/images/news_innovation_expo_1796741910769.jpg',
    storagePath: '',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'builtin_activity_courtyard',
    name: 'Lapangan & Taman Kampus',
    kind: 'image',
    url: '/src/assets/images/activity_campus_courtyard_1796741909641.jpg',
    storagePath: '',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
];

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function detectMediaKind(fileOrMime: File | string): MediaKind {
  const mime = typeof fileOrMime === 'string' ? fileOrMime : fileOrMime.type;
  const lower = mime.toLowerCase();
  if (lower.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(lower)) {
    return 'image';
  }
  if (
    lower.startsWith('video/') ||
    /\.(mp4|webm|ogg|mov)(\?|$)/i.test(lower) ||
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('vimeo.com')
  ) {
    return 'video';
  }
  return 'document';
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Aset Bawaan / URL';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function uploadMediaToStorage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; storagePath: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storagePath = `school-media/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });

    const timeoutId = window.setTimeout(() => {
      task.cancel();
      reject(
        new Error(
          'Waktu unggah Firebase Storage habis. Pastikan layanan Firebase Storage sudah diaktifkan di Firebase Console.'
        )
      );
    }, 25000);

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          onProgress(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        }
      },
      (err) => {
        window.clearTimeout(timeoutId);
        reject(err);
      },
      async () => {
        window.clearTimeout(timeoutId);
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, storagePath });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deleteMediaFromStorage(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Ignore if file already deleted or external URL
  }
}

export async function upsertMediaItemToFirestore(item: MediaItem): Promise<void> {
  const path = `media/${item.id}`;
  try {
    await setDoc(doc(db, 'media', item.id), {
      name: clip(item.name, 160),
      kind: item.kind,
      url: clip(item.url, 2000),
      storagePath: clip(item.storagePath, 500),
      mimeType: clip(item.mimeType, 120),
      sizeBytes: Math.max(0, Math.min(104857600, Number(item.sizeBytes) || 0)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMediaItemFromFirestore(id: string): Promise<void> {
  const path = `media/${id}`;
  try {
    await deleteDoc(doc(db, 'media', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function compressImageForLocalPreview(
  file: File,
  maxWidth = 1080
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.78));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
