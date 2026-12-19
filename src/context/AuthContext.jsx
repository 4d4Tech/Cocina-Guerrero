import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';
import {
  ensureUserProfile,
  logOutUser,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updateUserProfileData,
} from '../firebase/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [hasAdminClaim, setHasAdminClaim] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState('');
  const [postAuthCallback, setPostAuthCallback] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const tokenResult = await firebaseUser.getIdTokenResult();
          setHasAdminClaim(Boolean(tokenResult?.claims?.admin === true));
          setIsSuperAdmin(Boolean(tokenResult?.claims?.superAdmin === true));
        } catch {
          setHasAdminClaim(false);
          setIsSuperAdmin(false);
        }
        const userProfile = await ensureUserProfile(firebaseUser);
        setProfile(userProfile);
      } else {
        setUser(null);
        setProfile(null);
        setHasAdminClaim(false);
        setIsSuperAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const openLoginModal = useCallback((message = '', onSuccess = null) => {
    setAuthPromptMessage(message);
    setPostAuthCallback(() => onSuccess);
    setIsLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
    setAuthPromptMessage('');
    setPostAuthCallback(null);
  }, []);

  const handleSignIn = useCallback(
    async (email, password) => {
      const res = await signInWithEmail(email, password);
      setProfile(res.profile);
      setIsLoginModalOpen(false);
      if (postAuthCallback) {
        const cb = postAuthCallback;
        setPostAuthCallback(null);
        cb(res.user);
      }
      return res;
    },
    [postAuthCallback]
  );

  const handleSignUp = useCallback(
    async (payload) => {
      const res = await signUpWithEmail(payload);
      setProfile(res.profile);
      setIsLoginModalOpen(false);
      if (postAuthCallback) {
        const cb = postAuthCallback;
        setPostAuthCallback(null);
        cb(res.user);
      }
      return res;
    },
    [postAuthCallback]
  );

  const handleGoogleSignIn = useCallback(async () => {
    const res = await signInWithGoogle();
    setProfile(res.profile);
    setIsLoginModalOpen(false);
    if (postAuthCallback) {
      const cb = postAuthCallback;
      setPostAuthCallback(null);
      cb(res.user);
    }
    return res;
  }, [postAuthCallback]);

  const handleSignOut = useCallback(async () => {
    await logOutUser();
    setUser(null);
    setProfile(null);
  }, []);

  const handleUpdateProfile = useCallback(
    async (updates) => {
      if (!user) return;
      await updateUserProfileData(user.uid, updates);
      setProfile((prev) => ({ ...(prev || {}), ...updates }));
    },
    [user]
  );

  const isAdmin = Boolean(isSuperAdmin || hasAdminClaim || profile?.role === 'admin');

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      isAdmin,
      isSuperAdmin,
      isLoginModalOpen,
      authPromptMessage,
      openLoginModal,
      closeLoginModal,
      signIn: handleSignIn,
      signUp: handleSignUp,
      signInWithGoogle: handleGoogleSignIn,
      signOut: handleSignOut,
      updateProfile: handleUpdateProfile,
    }),
    [
      user,
      profile,
      loading,
      isAdmin,
      isSuperAdmin,
      isLoginModalOpen,
      authPromptMessage,
      openLoginModal,
      closeLoginModal,
      handleSignIn,
      handleSignUp,
      handleGoogleSignIn,
      handleSignOut,
      handleUpdateProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
