import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  popupResolver,
} from '../lib/firebase';
import { clip, LIMITS } from '../lib/validation';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<User>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function syncUserDocuments(currentUser: User) {
  const uid = currentUser.uid;
  const profileRef = doc(db, 'users', uid);
  const displayName = clip(
    currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
    LIMITS.userDisplayName.max
  );
  const photoUrl = clip(currentUser.photoURL || '', LIMITS.userPhotoUrl.max);

  try {
    await setDoc(
      profileRef,
      {
        displayName,
        ...(photoUrl ? { photoUrl } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  if (currentUser.email) {
    const privateRef = doc(db, 'users', uid, 'private', 'info');
    try {
      const existing = await getDoc(privateRef);
      if (!existing.exists()) {
        await setDoc(privateRef, {
          email: clip(currentUser.email, LIMITS.email.max),
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      // Do not block auth UI if private info read/write hits transient failure; log structured info
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
    }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void syncUserDocuments(nextUser).catch((err) => {
          console.error('Failed to sync user profile:', err);
        });
      }
    });
    return unsub;
  }, []);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return (
      user.emailVerified === true &&
      (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase()
    );
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider, popupResolver);
      setUser(res.user);
      return res.user;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (
        code !== 'auth/popup-closed-by-user' &&
        code !== 'auth/cancelled-popup-request'
      ) {
        console.error('Google sign-in error:', err);
      }
      throw err;
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const res = await signInWithEmailAndPassword(auth, email.trim(), password);
    setUser(res.user);
    return res.user;
  }, []);

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const cleanName = clip(name, LIMITS.userDisplayName.max);
      if (cleanName) {
        await updateProfile(res.user, { displayName: cleanName });
      }
      await sendEmailVerification(res.user).catch(() => {
        // Ignore verification email rate-limit during sign up; user can resend later
      });
      await res.user.reload();
      setUser(auth.currentUser);
      return auth.currentUser || res.user;
    },
    []
  );

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return null;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
    return auth.currentUser;
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      resetPassword,
      resendVerification,
      refreshUser,
      signOutUser,
    }),
    [
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      resetPassword,
      resendVerification,
      refreshUser,
      signOutUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
