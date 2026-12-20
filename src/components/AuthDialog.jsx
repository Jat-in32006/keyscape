import { useCallback, useEffect, useRef, useState } from 'react';
import { authErrorMessage, useAuth } from '../lib/auth.js';
import { IconArrowRight, IconX } from './Icons.jsx';

const RESEND_SECONDS = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Modal auth dialog: "Save your progress". Guests can close it at any time and
// keep using every lesson. One email field serves both Sign in and Create account.
export default function AuthDialog({ open, mode = 'signin', onModeChange, onClose }) {
  const auth = useAuth();
  const [view, setView] = useState('options'); // options | email | sent
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const openerRef = useRef(null);
  const inputRef = useRef(null);

  // Remember the button that opened the dialog and return focus to it on close.
  useEffect(() => {
    if (!open) return undefined;
    openerRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => headingRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(focusTimer);
      const opener = openerRef.current;
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
        window.setTimeout(() => opener.focus(), 30);
      }
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setView('options');
      setError('');
      setBusy(false);
    }
  }, [open, mode]);

  useEffect(() => {
    if (!open || view !== 'email') return undefined;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open, view]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleClose = useCallback(() => {
    if (busy) return;
    onClose?.();
  }, [busy, onClose]);

  // Focus trap + Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        handleClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const nodes = Array.from(
        dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === headingRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, handleClose]);

  if (!open || !auth.enabled) return null;

  const isCreate = mode === 'create';

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const { error: authError } = await auth.signInWithGoogle();
      if (authError) {
        setError(authErrorMessage(authError));
        setBusy(false);
      }
    } catch (thrown) {
      setError(authErrorMessage(thrown));
      setBusy(false);
    }
  };

  const sendLink = async (targetEmail) => {
    if (!EMAIL_RE.test(targetEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const { error: authError } = await auth.sendMagicLink(targetEmail);
      if (authError) {
        setError(authErrorMessage(authError));
        setBusy(false);
        return;
      }
      setView('sent');
      setCooldown(RESEND_SECONDS);
    } catch (thrown) {
      setError(authErrorMessage(thrown));
    }
    setBusy(false);
  };

  const handleEmailSubmit = (event) => {
    event.preventDefault();
    sendLink(email.trim());
  };

  return (
    <div className="modal-backdrop auth-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && handleClose()}>
      <div className="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title" ref={dialogRef}>
        <button type="button" className="icon-btn auth-close" onClick={handleClose} aria-label="Close">
          <IconX />
        </button>
        <span className="panel-kicker">{view === 'options' ? 'Accounts' : isCreate ? 'Create account' : 'Sign in'}</span>
        <h2 id="auth-title" tabIndex={-1} ref={headingRef}>
          Save your progress
        </h2>
        <p className="auth-lead">Free. We only store your lessons, scores and name.</p>

        {view === 'options' && (
          <>
            <div className="auth-actions">
              <button type="button" className="btn btn-secondary auth-google" onClick={handleGoogle} disabled={busy}>
                Continue with Google
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setView('email')} disabled={busy}>
                Continue with email
              </button>
            </div>
            <p className="auth-switch">
              {isCreate ? (
                <>
                  Already have one?{' '}
                  <button type="button" className="result-link" onClick={() => onModeChange?.('signin')}>
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  New here?{' '}
                  <button type="button" className="result-link" onClick={() => onModeChange?.('create')}>
                    Create account
                  </button>
                </>
              )}
            </p>
          </>
        )}

        {view === 'email' && (
          <form className="auth-form" onSubmit={handleEmailSubmit} noValidate>
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              ref={inputRef}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy}
              required
            />
            <p className="auth-hint">We send a one-time link. No password to remember.</p>
            <button type="submit" className="btn btn-primary" disabled={busy || !email.trim()}>
              {busy ? 'Sending…' : 'Send link'} {!busy && <IconArrowRight width="17" height="17" />}
            </button>
            <button type="button" className="result-link" onClick={() => { setView('options'); setError(''); }} disabled={busy}>
              Back
            </button>
          </form>
        )}

        {view === 'sent' && (
          <div className="auth-sent">
            <p>
              <strong>Check your email.</strong> We sent a link to {email.trim()}.
            </p>
            <p className="auth-hint">Open the link in this browser to finish. It expires soon for your safety.</p>
            <div className="auth-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => sendLink(email.trim())}
                disabled={busy || cooldown > 0}
              >
                {cooldown > 0 ? `Resend in ${cooldown} s` : 'Resend'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setView('email');
                  setError('');
                }}
                disabled={busy}
              >
                Change email
              </button>
            </div>
          </div>
        )}

        <p className="auth-error" role="alert" aria-live="assertive">
          {error}
        </p>

        <button type="button" className="auth-guest" onClick={handleClose} disabled={busy}>
          Continue as guest
        </button>
      </div>
    </div>
  );
}
