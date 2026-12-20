import { useEffect, useRef, useState } from 'react';
import { useAuth, userDisplayName, userInitials } from '../lib/auth.js';

// Top bar account controls. Hidden completely when accounts are not set up.
// Guest: "Sign in" (text) and "Create account" (primary).
// Signed in: initials avatar button that opens the account menu.
export default function AuthControls({ onSignIn, onCreateAccount, onOpenProgress, onOpenSettings }) {
  const auth = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setMenuOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        wrapRef.current?.querySelector('.auth-avatar')?.focus();
      }
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  if (!auth.enabled || auth.status === 'loading') return null;

  if (auth.status !== 'signedIn') {
    return (
      <div className="auth-controls auth-controls-guest">
        <button type="button" className="auth-text-btn" onClick={onSignIn}>
          Sign in
        </button>
        <button type="button" className="btn btn-primary auth-create-btn" onClick={onCreateAccount}>
          Create account
        </button>
      </div>
    );
  }

  const user = auth.user;
  const name = userDisplayName(user);

  return (
    <div className="auth-controls auth-controls-user" ref={wrapRef}>
      <button
        type="button"
        className="auth-avatar"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Account menu for ${name || 'your account'}`}
        onClick={() => setMenuOpen((value) => !value)}
      >
        {userInitials(user)}
      </button>
      {menuOpen && (
        <div className="auth-menu" role="menu" aria-label="Account">
          <span className="auth-menu-name">{name || user?.email || 'Signed in'}</span>
          <button
            type="button"
            role="menuitem"
            className="auth-menu-item"
            onClick={() => {
              setMenuOpen(false);
              onOpenProgress?.();
            }}
          >
            Your progress
          </button>
          {onOpenSettings && (
            <button
              type="button"
              role="menuitem"
              className="auth-menu-item"
              onClick={() => {
                setMenuOpen(false);
                onOpenSettings();
              }}
            >
              Settings
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            className="auth-menu-item"
            onClick={() => {
              setMenuOpen(false);
              auth.signOut();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
