import { createClient } from '@supabase/supabase-js';

// Accounts are optional. Without both env vars the whole account UI hides and
// the app keeps working as a guest with local storage only.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const accountsEnabled = Boolean(url && key);

export const supabase = accountsEnabled
  ? createClient(url, key, {
      auth: {
        // PKCE returns ?code= instead of tokens in the hash, so #routes still work.
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

const RETURN_KEY = 'keyscape:return';

// Save the hash route in sessionStorage before leaving for Google or email.
// Never put a #hash inside redirectTo: the provider would cut it off.
function rememberRoute() {
  try {
    sessionStorage.setItem(RETURN_KEY, window.location.hash || '#home');
  } catch {
    // Storage is optional.
  }
}

export function takeReturnRoute() {
  try {
    const hash = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    return hash;
  } catch {
    return null;
  }
}

export async function signInWithGoogle() {
  if (!supabase) return { error: new Error('Accounts are not set up.') };
  rememberRoute();
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
}

// One call for both "Sign in" and "Create account": an email magic link.
export async function sendMagicLink(email) {
  if (!supabase) return { error: new Error('Accounts are not set up.') };
  rememberRoute();
  return supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin, shouldCreateUser: true },
  });
}

export async function signOutAccount() {
  if (!supabase) return { error: null };
  return supabase.auth.signOut();
}
