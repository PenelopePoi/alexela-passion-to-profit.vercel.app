import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

// Only the public key belongs in the browser. A missing integration must not
// take the public site down or turn private routes into guest routes.
function createStudioClient() {
  if (!url || !key?.startsWith('sb_publishable_')) return null;
  try {
    return createClient(url, key, {
      global: {
        fetch: (input, init) => fetch(input, {
          ...init,
          signal: init?.signal ?? AbortSignal.timeout(15000),
        }),
      },
      auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
    });
  } catch {
    return null;
  }
}

export const studioAuth = createStudioClient()?.auth ?? null;

export async function studioBearer() {
  // Only use the local session to transport a token. Each protected endpoint
  // independently verifies the token and checks its access requirements.
  const session = await studioAuth?.getSession();
  const token = session?.data.session?.access_token;
  if (!token || session?.error) throw new Error('Sign in to the studio to continue.');
  return 'Bearer ' + token;
}
