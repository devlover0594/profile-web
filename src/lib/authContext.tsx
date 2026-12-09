import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AccountType, UserProfile } from '../types/school';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  ensureUserProfile,
  toggleSavedMajorInFirestore,
  toggleSavedNewsInFirestore,
  updateUserProfileInFirestore,
} from './userService';

interface FirebaseAuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  profileLoading: boolean;
  authError: string;
  clearAuthError: () => void;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  saveProfile: (patch: {
    displayName: string;
    accountType: AccountType;
    preferredMajor: string;
  }) => Promise<void>;
  toggleSavedMajor: (majorId: string) => Promise<void>;
  toggleSavedNews: (newsId: string) => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('popup-closed-by-user')) {
    return 'Proses masuk dibatalkan sebelum selesai.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Jendela masuk Google diblokir peramban. Izinkan pop-up lalu coba lagi.';
  }
  if (raw.includes('unauthorized-domain')) {
    return 'Domain aplikasi belum terdaftar di Firebase Authentication.';
  }
  return raw || 'Gagal masuk dengan akun Google.';
}

export function FirebaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let mounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!mounted) return;
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        setProfileLoading(true);
        try {
          const loaded = await ensureUserProfile(nextUser);
          if (mounted) setProfile(loaded);
        } catch (err) {
          if (mounted) {
            setAuthError(
              err instanceof Error
                ? 'Profil tersinkron terbatas (cek izin Firestore).'
                : 'Gagal memuat profil pengguna.'
            );
          }
        } finally {
          if (mounted) setProfileLoading(false);
        }
      } else {
        setProfile(null);
        setProfileLoading(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = async (): Promise<User | null> => {
    setAuthError('');
    try {
      const signedInUser = await signInWithGoogle();
      return signedInUser;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return null;
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    await signOutUser();
    setProfile(null);
  };

  const saveProfile = async (patch: {
    displayName: string;
    accountType: AccountType;
    preferredMajor: string;
  }) => {
    if (!user || !user.emailVerified) return;
    await updateUserProfileInFirestore(user.uid, {
      ...patch,
      photoUrl: user.photoURL || '',
    });
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            displayName: patch.displayName.trim() || prev.displayName,
            accountType: patch.accountType,
            preferredMajor: patch.preferredMajor.trim(),
          }
        : prev
    );
  };

  const toggleSavedMajor = async (majorId: string) => {
    if (!user || !user.emailVerified || !profile) return;
    const nextIds = await toggleSavedMajorInFirestore(
      user.uid,
      profile.savedMajorIds,
      majorId
    );
    setProfile((prev) => (prev ? { ...prev, savedMajorIds: nextIds } : prev));
  };

  const toggleSavedNews = async (newsId: string) => {
    if (!user || !user.emailVerified || !profile) return;
    const nextIds = await toggleSavedNewsInFirestore(
      user.uid,
      profile.savedNewsIds,
      newsId
    );
    setProfile((prev) => (prev ? { ...prev, savedNewsIds: nextIds } : prev));
  };

  return (
    <FirebaseAuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        profileLoading,
        authError,
        clearAuthError: () => setAuthError(''),
        signIn,
        signOut: handleSignOut,
        saveProfile,
        toggleSavedMajor,
        toggleSavedNews,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseAuthContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}
