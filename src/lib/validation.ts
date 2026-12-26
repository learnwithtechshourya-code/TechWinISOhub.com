export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const ORDER_REF_PATTERN = /^WIN-USB-[A-Z0-9]+$/;

export const LIMITS = {
  userDisplayName: { min: 1, max: 100 },
  userPhotoUrl: { min: 0, max: 500 },
  email: { min: 3, max: 254 },
  usbId: { min: 1, max: 64 },
  usbName: { min: 1, max: 120 },
  usbSubtitle: { min: 1, max: 160 },
  usbDescription: { min: 1, max: 1000 },
  usbImage: { min: 1, max: 600 },
  usbImageAlt: { min: 1, max: 240 },
  usbFormat: { min: 1, max: 120 },
  usbIncludesMax: 12,
  usbVariantsMax: 6,
  isoId: { min: 1, max: 32 },
  isoName: { min: 1, max: 80 },
  isoTagline: { min: 1, max: 140 },
  isoDescription: { min: 1, max: 1000 },
  isoVersion: { min: 1, max: 60 },
  isoBuild: { min: 1, max: 60 },
  isoArch: { min: 1, max: 100 },
  isoSize: { min: 1, max: 60 },
  isoReleaseDate: { min: 1, max: 40 },
  isoSupportStatus: { min: 1, max: 80 },
  isoSourceLabel: { min: 1, max: 80 },
  isoUrl: { min: 8, max: 400 },
  isoEditionsMax: 10,
  isoRequirementsMax: 12,
  isoVerifyCmd: { min: 1, max: 400 },
  isoNotes: { min: 1, max: 1200 },
  tutorialId: { min: 1, max: 80 },
  tutorialCategory: { min: 1, max: 50 },
  tutorialTitle: { min: 1, max: 160 },
  tutorialExcerpt: { min: 1, max: 400 },
  tutorialReadTime: { min: 1, max: 40 },
  tutorialPublished: { min: 1, max: 40 },
  tutorialImage: { min: 1, max: 600 },
  tutorialImageAlt: { min: 1, max: 240 },
  tutorialIntro: { min: 1, max: 1200 },
  tutorialStepsMax: 15,
  tutorialTip: { min: 0, max: 600 },
  faqId: { min: 1, max: 80 },
  faqQuestion: { min: 5, max: 300 },
  faqAnswer: { min: 5, max: 2000 },
  orderRef: { min: 5, max: 40 },
  orderCustomerName: { min: 1, max: 120 },
  orderItemsMax: 20,
  adminNotes: { min: 0, max: 1000 },
  contactName: { min: 1, max: 120 },
  contactTopic: { min: 1, max: 80 },
  contactMessage: { min: 10, max: 3000 },
} as const;

export function slugifyId(input: string, maxLen = 64): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
  return cleaned || `item-${Date.now().toString(36)}`;
}

export function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password, or use Google Sign-In.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing. Try again, open the app in a new tab, or use Email & Password below.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window was already opened. Complete sign-in in that window or try again.';
    case 'auth/popup-blocked':
      return 'Browser blocked the sign-in popup. Allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for sign-in yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/internal-error':
      return 'Google Sign-In hit a temporary popup or browser restriction error. Allow popups/third-party cookies for firebaseapp.com, open the app in its own tab, or sign in with Email & Password below.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication servers.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export function extractFriendlyErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.toLowerCase().includes('quota exceeded')) {
    return 'Daily Firestore quota exceeded. Quota resets at midnight Pacific time.';
  }
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('missing or insufficient permissions')) {
        return 'Permission denied by Firestore security rules. Make sure you are signed in with a verified account.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return raw;
}
