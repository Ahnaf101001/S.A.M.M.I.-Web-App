import { FirebaseError } from "firebase/app";

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match. Check them and try again.",
  "auth/wrong-password": "That email and password don't match. Check them and try again.",
  "auth/user-not-found": "That email and password don't match. Check them and try again.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-password": "Enter your password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a minute, or reset your password.",
  "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
  "auth/weak-password": "Choose a stronger password (at least 8 characters).",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups for this site and try again.",
  "auth/operation-not-allowed": "This sign-in method isn't enabled in the Firebase console yet.",
  "auth/unauthorized-domain": "This domain isn't authorized in Firebase (Authentication → Settings → Authorized domains).",
  "auth/invalid-api-key": "The Firebase API key is invalid. Check NEXT_PUBLIC_FIREBASE_API_KEY.",
  "auth/configuration-not-found": "Firebase Authentication isn't set up for this project yet.",
  "auth/credential-already-in-use": "That account is already linked to a different user.",
  "auth/requires-recent-login": "Please sign in again to continue.",
  "auth/missing-email": "Enter your email address.",
};

/** Errors that mean "the user changed their mind" — no toast needed. */
export const SILENT_CODES = new Set(["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"]);

export function authErrorCode(err: unknown): string | null {
  return err instanceof FirebaseError ? err.code : null;
}

export function authErrorMessage(err: unknown): string {
  const code = authErrorCode(err);
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (err instanceof Error && err.message) return err.message.replace(/^Firebase:\s*/, "");
  return "Something went wrong. Please try again.";
}

/** Only allow same-site relative redirects ("/download"), never "//evil.com". */
export function safeRedirect(target: string | null | undefined, fallback = "/download"): string {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return fallback;
  return target;
}
