"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  GithubAuthProvider,
  GoogleAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
  type AuthCredential,
  type User,
  type UserCredential,
} from "firebase/auth";
import { toast } from "sonner";
import { getFirebaseAuth, isFirebaseConfigured } from "./firebase";
import { authErrorCode } from "./auth-errors";

export type OAuthProviderId = "google" | "github";

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  /** Email verified by Firebase, or the account comes from Google/GitHub. */
  verified: boolean;
  /** "password" | "google.com" | "github.com" */
  providers: string[];
  preview: boolean;
}

interface PendingLink {
  email: string | null;
  attempted: OAuthProviderId;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  configured: boolean;
  /** Local-only preview session, offered in development when Firebase keys are missing. */
  previewAvailable: boolean;
  pendingLink: PendingLink | null;
  signInWithEmail(email: string, password: string): Promise<void>;
  signUpWithEmail(name: string, email: string, password: string): Promise<void>;
  signInWithProvider(id: OAuthProviderId): Promise<boolean>;
  resetPassword(email: string): Promise<void>;
  resendVerification(): Promise<void>;
  refreshUser(): Promise<void>;
  signOut(): Promise<void>;
  startPreview(): void;
  clearPendingLink(): void;
  getIdToken(): Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PREVIEW_KEY = "sammi.preview-session";
const PREVIEW_EVENT = "sammi:preview";
const previewAvailable = !isFirebaseConfigured && process.env.NODE_ENV !== "production";

function subscribePreview(cb: () => void) {
  window.addEventListener(PREVIEW_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PREVIEW_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
const readPreview = () => previewAvailable && window.sessionStorage.getItem(PREVIEW_KEY) === "1";
const readPreviewServer = () => false;

const PREVIEW_USER: AppUser = {
  uid: "local-preview",
  email: "preview@localhost",
  displayName: "Local Preview",
  photoURL: null,
  verified: true,
  providers: ["preview"],
  preview: true,
};

function toAppUser(u: User): AppUser {
  const providers = u.providerData.map((p) => p.providerId);
  return {
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    photoURL: u.photoURL,
    verified: u.emailVerified || providers.some((p) => p === "google.com" || p === "github.com"),
    providers,
    preview: false,
  };
}

function makeProvider(id: OAuthProviderId) {
  if (id === "google") {
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    return p;
  }
  const p = new GithubAuthProvider();
  p.addScope("read:user");
  p.addScope("user:email");
  return p;
}

const PROVIDER_LABEL: Record<OAuthProviderId, string> = { google: "Google", github: "GitHub" };

function verificationSettings() {
  return { url: `${window.location.origin}/signin?verified=1`, handleCodeInApp: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [userVersion, setUserVersion] = useState(0);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [pendingLink, setPendingLink] = useState<PendingLink | null>(null);
  const pendingCredential = useRef<AuthCredential | null>(null);
  const preview = useSyncExternalStore(subscribePreview, readPreview, readPreviewServer);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setUserVersion((v) => v + 1);
      setLoading(false);
    });
  }, []);

  const user = useMemo<AppUser | null>(() => {
    if (fbUser) return toAppUser(fbUser);
    return preview ? PREVIEW_USER : null;
    // userVersion re-derives after user.reload() mutates the same User object
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fbUser, preview, userVersion]);

  /** After any successful sign-in, attach a credential left over from an account-exists conflict. */
  const finishLinking = useCallback(async (cred: UserCredential) => {
    const pending = pendingCredential.current;
    if (!pending) return;
    try {
      await linkWithCredential(cred.user, pending);
      toast.success(`${pending.providerId === "github.com" ? "GitHub" : "Google"} is now linked to this account.`);
    } catch (err) {
      if (authErrorCode(err) !== "auth/provider-already-linked") {
        toast.error("Signed in, but the other provider couldn't be linked. You can try again later.");
      }
    } finally {
      pendingCredential.current = null;
      setPendingLink(null);
    }
  }, []);

  const requireAuth = useCallback(() => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Firebase isn't configured yet. Add your keys to .env.local and restart the dev server.");
    return auth;
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
      await finishLinking(cred);
    },
    [requireAuth, finishLinking],
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(requireAuth(), email.trim(), password);
      if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      try {
        await sendEmailVerification(cred.user, verificationSettings());
      } catch {
        // Retry without a continue URL (e.g. the domain isn't on the authorized list).
        await sendEmailVerification(cred.user);
      }
      setUserVersion((v) => v + 1);
    },
    [requireAuth],
  );

  const signInWithProvider = useCallback(
    async (id: OAuthProviderId): Promise<boolean> => {
      const auth = requireAuth();
      try {
        const cred = await signInWithPopup(auth, makeProvider(id));
        await finishLinking(cred);
        return true;
      } catch (err) {
        if (authErrorCode(err) === "auth/account-exists-with-different-credential") {
          const credential =
            id === "google"
              ? GoogleAuthProvider.credentialFromError(err as never)
              : GithubAuthProvider.credentialFromError(err as never);
          const email = ((err as { customData?: { email?: string } }).customData?.email ?? null) as string | null;
          pendingCredential.current = credential;
          setPendingLink({ email, attempted: id });
          return false;
        }
        throw err;
      }
    },
    [requireAuth, finishLinking],
  );

  const resetPassword = useCallback(
    async (email: string) => {
      await sendPasswordResetEmail(requireAuth(), email.trim(), { url: `${window.location.origin}/signin` }).catch(
        async (err) => {
          if (authErrorCode(err) === "auth/unauthorized-continue-uri") {
            await sendPasswordResetEmail(requireAuth(), email.trim());
            return;
          }
          throw err;
        },
      );
    },
    [requireAuth],
  );

  const resendVerification = useCallback(async () => {
    const current = getFirebaseAuth()?.currentUser;
    if (!current) throw new Error("Sign in first.");
    await sendEmailVerification(current, verificationSettings()).catch(async (err) => {
      if (authErrorCode(err) === "auth/unauthorized-continue-uri") return sendEmailVerification(current);
      throw err;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const current = getFirebaseAuth()?.currentUser;
    if (!current) return;
    await current.reload();
    await current.getIdToken(true);
    setUserVersion((v) => v + 1);
  }, []);

  const signOut = useCallback(async () => {
    if (previewAvailable) {
      window.sessionStorage.removeItem(PREVIEW_KEY);
      window.dispatchEvent(new Event(PREVIEW_EVENT));
    }
    const auth = getFirebaseAuth();
    if (auth) await fbSignOut(auth);
  }, []);

  const startPreview = useCallback(() => {
    if (!previewAvailable) return;
    window.sessionStorage.setItem(PREVIEW_KEY, "1");
    window.dispatchEvent(new Event(PREVIEW_EVENT));
  }, []);

  const clearPendingLink = useCallback(() => {
    pendingCredential.current = null;
    setPendingLink(null);
  }, []);

  const getIdToken = useCallback(async () => {
    const current = getFirebaseAuth()?.currentUser;
    return current ? current.getIdToken() : null;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configured: isFirebaseConfigured,
      previewAvailable,
      pendingLink,
      signInWithEmail,
      signUpWithEmail,
      signInWithProvider,
      resetPassword,
      resendVerification,
      refreshUser,
      signOut,
      startPreview,
      clearPendingLink,
      getIdToken,
    }),
    [
      user,
      loading,
      pendingLink,
      signInWithEmail,
      signUpWithEmail,
      signInWithProvider,
      resetPassword,
      resendVerification,
      refreshUser,
      signOut,
      startPreview,
      clearPendingLink,
      getIdToken,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export { PROVIDER_LABEL };
