import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import {
  accountsEnabled,
  sendMagicLink,
  signInWithGoogle,
  signOutAccount,
  supabase,
  takeReturnRoute,
} from './supabase.js';

const AuthContext = createContext({
  status: 'guest',
  user: null,
  enabled: false,
  signInWithGoogle: async () => ({ error: null }),
  sendMagicLink: async () => ({ error: null }),
  signOut: async () => ({ error: null }),
});

// Auth states: loading (session check), guest (no account), signedIn.
export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: accountsEnabled ? 'loading' : 'guest', user: null });

  useEffect(() => {
    if (!accountsEnabled || !supabase) return undefined;
    let alive = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const user = data?.session?.user || null;
      setState({ status: user ? 'signedIn' : 'guest', user });
      const back = takeReturnRoute();
      if (user && back) window.location.hash = back;
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      const user = session?.user || null;
      setState({ status: user ? 'signedIn' : 'guest', user });
    });

    return () => {
      alive = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      enabled: accountsEnabled,
      signInWithGoogle,
      sendMagicLink,
      signOut: signOutAccount,
    }),
    [state]
  );

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  return useContext(AuthContext);
}

export function userDisplayName(user) {
  if (!user) return '';
  const meta = user.user_metadata || {};
  const name = meta.full_name || meta.name || '';
  if (name) return name;
  return user.email ? user.email.split('@')[0] : '';
}

export function userInitials(user) {
  const name = userDisplayName(user);
  if (!name) return '';
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Plain-sentence errors for the auth dialog. Nothing technical.
export function authErrorMessage(error) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'You are offline. Check your connection and try again.';
  }
  const raw = typeof error === 'string' ? error : error?.message || '';
  const code = String(error?.code || '');
  const status = Number(error?.status || 0);
  const msg = `${raw} ${code}`.toLowerCase();
  if (msg.includes('expired') || msg.includes('otp_expired')) {
    return 'This link expired. Send a new one.';
  }
  if (msg.includes('rate limit') || msg.includes('too many') || status === 429) {
    return 'Too many tries. Try again in a minute.';
  }
  if (msg.includes('popup') || msg.includes('blocked') || msg.includes('cancelled') || msg.includes('canceled')) {
    return 'The sign-in window was blocked. Allow pop-ups for this site and try again.';
  }
  if (msg.includes('email') || msg.includes('invalid format') || msg.includes('validation')) {
    return 'Enter a valid email address.';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'We could not reach the server. Check your connection and try again.';
  }
  return 'Something went wrong. Check your connection and try again.';
}
