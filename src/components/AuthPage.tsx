import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogoMark } from './WindowsArtwork';
import { formatFriendlyAuthError } from '../lib/validation';

interface AuthPageProps {
  onNavigateHome: () => void;
  onNavigateAdmin: () => void;
  onOpenMyOrders: () => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

export function AuthPage({
  onNavigateHome,
  onNavigateAdmin,
  onOpenMyOrders,
}: AuthPageProps) {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    resendVerification,
    refreshUser,
    signOutUser,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errorSource, setErrorSource] = useState<'google' | 'email' | null>(null);
  const [errorCode, setErrorCode] = useState('');
  const [notice, setNotice] = useState('');

  const clearFeedback = () => {
    setError('');
    setErrorSource(null);
    setErrorCode('');
    setNotice('');
  };

  const extractAuthCode = (err: unknown): string =>
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  const showOpenInNewTab =
    errorCode === 'auth/internal-error' ||
    errorCode === 'auth/popup-blocked' ||
    errorCode === 'auth/popup-closed-by-user';

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setBusy(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn.emailVerified && signedIn.email?.toLowerCase() === 'learnwithtechshourya@gmail.com') {
        onNavigateAdmin();
      } else {
        onNavigateHome();
      }
    } catch (err) {
      const code = extractAuthCode(err);
      if (code === 'auth/cancelled-popup-request') {
        return;
      }
      setErrorSource('google');
      setErrorCode(code);
      setError(formatFriendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearFeedback();

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorSource('email');
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setBusy(true);
      try {
        await resetPassword(cleanEmail);
        setNotice('Password reset link sent. Check your inbox and spam folder.');
      } catch (err) {
        setErrorSource('email');
        setErrorCode(extractAuthCode(err));
        setError(formatFriendlyAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorSource('email');
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setErrorSource('email');
      setError('Please enter your full name.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signin') {
        const signedIn = await signInWithEmail(cleanEmail, password);
        if (signedIn.emailVerified && signedIn.email?.toLowerCase() === 'learnwithtechshourya@gmail.com') {
          onNavigateAdmin();
        } else {
          onNavigateHome();
        }
      } else {
        await signUpWithEmail(name.trim(), cleanEmail, password);
        setNotice(
          'Account created! We sent a verification email to your inbox. Please verify your address to unlock checkout and admin features.'
        );
      }
    } catch (err) {
      setErrorSource('email');
      setErrorCode(extractAuthCode(err));
      setError(formatFriendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await resendVerification();
      setNotice('Verification email sent. Open the link in your inbox, then click Refresh Status.');
    } catch (err) {
      setError(formatFriendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const updated = await refreshUser();
      if (updated?.emailVerified) {
        setNotice('Email verified! Your full account access is now active.');
      } else {
        setNotice('Still awaiting verification. Click the link in your inbox first.');
      }
    } catch (err) {
      setError(formatFriendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="py-12 sm:py-20">
      <div className="max-w-lg mx-auto px-5 sm:px-8">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-sm font-medium mb-6 cursor-pointer transition-colors hover:text-[#00D4FF]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tech WinISO Hub</span>
        </button>

        <div className="glass-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1677FF]/15 border border-[#00D4FF]/25 mx-auto">
              <BrandLogoMark className="w-7 h-7" />
            </div>
            <h1
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {user
                ? 'Your Account'
                : mode === 'signin'
                  ? 'Sign In'
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Reset Password'}
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {user
                ? 'Manage your Tech WinISO Hub profile and orders.'
                : 'Sign in with Google or email to place Virtual USB orders and access your account.'}
            </p>
          </div>

          {user ? (
            <div className="space-y-5">
              <div
                className="flex items-center gap-3.5 p-4 rounded-xl border"
                style={{
                  backgroundColor: 'var(--code-bg)',
                  borderColor: 'var(--glass-border)',
                }}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover shrink-0 border border-[#00D4FF]/30"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#1677FF]/25 text-[#00D4FF] font-bold flex items-center justify-center shrink-0">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm font-semibold truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {user.displayName || 'Tech WinISO Member'}
                  </p>
                  <p
                    className="text-xs truncate font-mono-tech"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {user.email}
                  </p>
                </div>
              </div>

              {!user.emailVerified && (
                <div className="p-4 rounded-xl border border-amber-500/35 bg-amber-500/10 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <MailCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-amber-300">
                        Verify your email address
                      </p>
                      <p className="text-xs text-amber-200/80 mt-0.5 leading-relaxed">
                        Email verification is required before completing orders or unlocking Admin access.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleResend}
                      className="btn-glass-secondary px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Resend Email
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRefresh}
                      className="btn-electric inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                      <span>Refresh Status</span>
                    </button>
                  </div>
                </div>
              )}

              {notice && (
                <div className="flex items-start gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{notice}</span>
                </div>
              )}

              {error && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3" role="alert">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onOpenMyOrders}
                  className="btn-glass-secondary py-2.5 px-4 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  My Orders
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onNavigateAdmin}
                    className="btn-electric inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Admin Panel</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  onNavigateHome();
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors hover:border-red-400/50 hover:text-red-400"
                style={{
                  borderColor: 'var(--glass-border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Google Sign-In */}
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full btn-glass-secondary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {error && errorSource === 'google' && (
                <div
                  className="text-sm text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 space-y-2.5 leading-relaxed"
                  role="alert"
                >
                  <p>{error}</p>
                  {showOpenInNewTab && (
                    <a
                      href={window.location.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in New Tab</span>
                    </a>
                  )}
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px" style={{ backgroundColor: 'var(--divider)' }} />
                <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  or with email
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: 'var(--divider)' }} />
              </div>

              {/* Tabs */}
              {mode !== 'reset' && (
                <div
                  className="grid grid-cols-2 p-1 rounded-xl border"
                  style={{
                    backgroundColor: 'var(--code-bg)',
                    borderColor: 'var(--glass-border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      clearFeedback();
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      mode === 'signin' ? 'bg-[#1677FF] text-white' : ''
                    }`}
                    style={mode === 'signin' ? undefined : { color: 'var(--text-secondary)' }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      clearFeedback();
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      mode === 'signup' ? 'bg-[#1677FF] text-white' : ''
                    }`}
                    style={mode === 'signup' ? undefined : { color: 'var(--text-secondary)' }}
                  >
                    Create Account
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'signup' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-name"
                      className="block text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      maxLength={100}
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]"
                      style={{
                        backgroundColor: 'var(--input-bg)',
                        borderColor: 'var(--glass-border)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-email"
                    className="block text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    maxLength={254}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]"
                    style={{
                      backgroundColor: 'var(--input-bg)',
                      borderColor: 'var(--glass-border)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {mode !== 'reset' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="auth-password"
                        className="block text-sm font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Password
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('reset');
                            clearFeedback();
                          }}
                          className="text-xs font-medium cursor-pointer hover:underline"
                          style={{ color: 'var(--accent-secondary)' }}
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <input
                      id="auth-password"
                      type="password"
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]"
                      style={{
                        backgroundColor: 'var(--input-bg)',
                        borderColor: 'var(--glass-border)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                )}

                {error && errorSource === 'email' && (
                  <p
                    className="text-sm text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 leading-relaxed"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                {notice && (
                  <div className="flex items-start gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{notice}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="btn-electric w-full py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {busy
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign In'
                        : mode === 'signup'
                          ? 'Create Account'
                          : 'Send Reset Link'}
                  </span>
                </button>

                {mode === 'reset' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      clearFeedback();
                    }}
                    className="w-full text-xs font-medium py-1.5 cursor-pointer hover:underline"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Back to Sign In
                  </button>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
