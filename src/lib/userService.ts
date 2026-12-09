import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { AccountType, PpdbInquiry, UserProfile } from '../types/school';
import { db, handleFirestoreError, OperationType } from './firebase';

const ALLOWED_ACCOUNT_TYPES: AccountType[] = [
  'calon-siswa',
  'orang-tua',
  'alumni',
  'umum',
];

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function normalizeIdArray(raw: unknown, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const unique: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const clean = item.trim().slice(0, 128);
      if (clean && !unique.includes(clean)) {
        unique.push(clean);
      }
      if (unique.length >= maxLen) break;
    }
  }
  return unique;
}

function normalizeAccountType(raw: unknown): AccountType {
  return ALLOWED_ACCOUNT_TYPES.includes(raw as AccountType)
    ? (raw as AccountType)
    : 'calon-siswa';
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const raw = snap.data();
      return {
        uid: user.uid,
        displayName: String(raw.displayName || user.displayName || 'Pengguna Google'),
        email: String(raw.email || user.email || ''),
        photoUrl: String(raw.photoUrl || user.photoURL || ''),
        accountType: normalizeAccountType(raw.accountType),
        preferredMajor: String(raw.preferredMajor || ''),
        savedMajorIds: normalizeIdArray(raw.savedMajorIds, 20),
        savedNewsIds: normalizeIdArray(raw.savedNewsIds, 30),
        createdAt: raw.createdAt?.toDate
          ? raw.createdAt.toDate().toLocaleDateString('id-ID')
          : undefined,
      };
    }

    const displayName = clip(user.displayName || 'Pengguna Google', 120) || 'Pengguna Google';
    const email = clip(user.email || '', 120);
    const photoUrl = clip(user.photoURL || '', 500);

    await setDoc(ref, {
      uid: user.uid,
      displayName,
      email,
      photoUrl,
      accountType: 'calon-siswa' as AccountType,
      preferredMajor: '',
      savedMajorIds: [],
      savedNewsIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: user.uid,
      displayName,
      email,
      photoUrl,
      accountType: 'calon-siswa',
      preferredMajor: '',
      savedMajorIds: [],
      savedNewsIds: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfileInFirestore(
  uid: string,
  patch: {
    displayName: string;
    accountType: AccountType;
    preferredMajor: string;
    photoUrl?: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const cleanName = clip(patch.displayName, 120) || 'Pengguna Google';
    const cleanMajor = clip(patch.preferredMajor, 140);
    const cleanType = normalizeAccountType(patch.accountType);

    const payload: Record<string, unknown> = {
      displayName: cleanName,
      accountType: cleanType,
      preferredMajor: cleanMajor,
      updatedAt: serverTimestamp(),
    };
    if (patch.photoUrl !== undefined) {
      payload.photoUrl = clip(patch.photoUrl, 500);
    }

    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleSavedMajorInFirestore(
  uid: string,
  currentIds: string[],
  majorId: string
): Promise<string[]> {
  const path = `users/${uid}`;
  const cleanId = clip(majorId, 128);
  const exists = currentIds.includes(cleanId);
  const next = exists
    ? currentIds.filter((id) => id !== cleanId)
    : [cleanId, ...currentIds].slice(0, 20);

  try {
    await updateDoc(doc(db, 'users', uid), {
      savedMajorIds: next,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleSavedNewsInFirestore(
  uid: string,
  currentIds: string[],
  newsId: string
): Promise<string[]> {
  const path = `users/${uid}`;
  const cleanId = clip(newsId, 128);
  const exists = currentIds.includes(cleanId);
  const next = exists
    ? currentIds.filter((id) => id !== cleanId)
    : [cleanId, ...currentIds].slice(0, 30);

  try {
    await updateDoc(doc(db, 'users', uid), {
      savedNewsIds: next,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadMyInquiriesFromFirestore(uid: string): Promise<PpdbInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const raw = d.data();
      const ts = raw.createdAt?.toMillis ? raw.createdAt.toMillis() : 0;
      return {
        ts,
        item: {
          id: d.id,
          ownerUid: String(raw.ownerUid || ''),
          studentName: String(raw.studentName || ''),
          email: String(raw.email || ''),
          phone: String(raw.phone || ''),
          targetMajor: String(raw.targetMajor || ''),
          message: String(raw.message || ''),
          status: (raw.status as PpdbInquiry['status']) || 'baru',
          createdAt: raw.createdAt?.toDate
            ? raw.createdAt.toDate().toLocaleDateString('id-ID')
            : 'Baru saja',
        } satisfies PpdbInquiry,
      };
    });
    items.sort((a, b) => b.ts - a.ts);
    return items.map((entry) => entry.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
