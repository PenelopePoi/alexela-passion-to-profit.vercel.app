import type { VercelRequest, VercelResponse } from '@vercel/node';

type StudioIdentity = { id: string; isAdmin: boolean; stripeCustomerId?: string };

export async function requireStudioUser(
  req: VercelRequest, res: VercelResponse, staffOnly = false
): Promise<StudioIdentity | null> {
  res.setHeader('Cache-Control', 'private, no-store');
  const deny = (status: number, error: string) => {
    res.status(status).json({ error });
    return null;
  };
  // Financial services also check their original Firebase Authorization header.
  const bearer = staffOnly ? req.headers['x-studio-authorization'] : req.headers.authorization;
  if (typeof bearer !== 'string' || !/^Bearer [^\s,]+$/i.test(bearer)) {
    return deny(401, 'Studio sign-in required.');
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key?.startsWith('sb_publishable_')) return deny(503, 'Sign-in unavailable.');

  try {
    // Supabase Auth validates the bearer and returns current server-managed
    // roles. Never trust claims decoded from the request or user_metadata.
    const response = await fetch(new URL('/auth/v1/user', url), {
      headers: { apikey: key, Authorization: bearer },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
    if ([400, 401, 403].includes(response.status)) return deny(401, 'Sign in again.');
    if (!response.ok) return deny(503, 'Could not verify sign-in.');
    const user = await response.json();
    if (!user?.id || !user.email_confirmed_at || user.is_anonymous) {
      return deny(401, 'A verified email is required.');
    }
    const isAdmin = user.app_metadata?.studio_admin === true;
    if (staffOnly && !isAdmin) return deny(403, 'Studio administrator access required.');
    return { id: user.id, isAdmin, stripeCustomerId: user.app_metadata?.stripe_customer_id };
  } catch {
    return deny(503, 'Could not verify sign-in.');
  }
}
