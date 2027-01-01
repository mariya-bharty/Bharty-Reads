// =============================================================
//  Supabase browser client – used ONLY for Google OAuth.
//  It runs with the PUBLIC anon key (never the service role).
//  The backend verifies the resulting session token before
//  issuing the app's own JWT.
// =============================================================
import { createClient } from '@supabase/supabase-js';

const URL_KEY = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

let client = null;

function getClient() {
  if (!URL_KEY || !ANON_KEY) return null;
  if (!client) {
    client = createClient(URL_KEY, ANON_KEY, {
      auth: {
        // Restores the OAuth session after Google redirects back
        detectSessionInUrl: true,
        persistSession: true,
      },
    });
  }
  return client;
}

// Is Google sign-in configured (keys present)?
export function googleAuthReady() {
  return Boolean(URL_KEY && ANON_KEY);
}

// Starts the Google OAuth redirect via Supabase.
export async function startGoogleSignIn() {
  const supabase = getClient();
  if (!supabase) throw new Error('Google sign-in is not configured.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) throw error;
}

// Returns the Supabase access token if a Google session exists.
export async function getGoogleAccessToken() {
  const supabase = getClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data && data.session ? data.session.access_token : null;
  } catch {
    return null;
  }
}

// Signs out of the Supabase OAuth session (leaves app JWT alone).
export async function endGoogleSession() {
  const supabase = getClient();
  if (!supabase) return;
  try { await supabase.auth.signOut(); } catch { /* ignore */ }
}
