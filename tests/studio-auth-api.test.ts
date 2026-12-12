// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { requireStudioUser } from '../api/_lib/studioAuth';
import generate from '../api/brand/generate';
import portal from '../api/stripe/portal';
import invoice from '../api/invoice/index';
import financial from '../api/financial/index';

function response() {
  return { status: vi.fn().mockReturnThis(), setHeader: vi.fn(), json: vi.fn(), end: vi.fn() };
}
const account = { id: 'unique', email_confirmed_at: '2026-01-01T00:00:00Z', is_anonymous: false };
const req = { method: 'POST', headers: { authorization: 'Bearer session' }, query: {}, body: {} };
const remote = vi.fn();

describe('protected studio services', () => {
  beforeEach(() => {
    vi.stubEnv('SUPABASE_URL', 'https://test.supabase.co');
    vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
    vi.stubGlobal('fetch', remote.mockReset());
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it.each([generate, portal, financial, invoice])('requires credentials before accessing services', async handler => {
    const res = response();
    await handler({ ...req, headers: {} } as any, res as any);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
    expect(remote).not.toHaveBeenCalled();
  });
  it('validates the bearer using only the publishable key and current Auth user', async () => {
    remote.mockResolvedValue(Response.json(account));
    expect(await requireStudioUser(req as any, response() as any)).toMatchObject({ id: 'unique', isAdmin: false });
    expect(remote.mock.calls[0][0].href).toBe('https://test.supabase.co/auth/v1/user');
    expect(remote.mock.calls[0][1]).toMatchObject({
      headers: { apikey: 'sb_publishable_test', Authorization: 'Bearer session' }, redirect: 'error', cache: 'no-store',
    });
  });
  it('rejects bad tokens, anonymous accounts and unconfirmed emails', async () => {
    for (const reply of [new Response(null, { status: 401 }), Response.json({ ...account, is_anonymous: true }),
      Response.json({ ...account, email_confirmed_at: null })]) {
      remote.mockResolvedValueOnce(reply);
      const res = response();
      await generate(req as any, res as any);
      expect(res.status).toHaveBeenCalledWith(401);
    }
  });
  it('keeps verification failures private and rejects secret key substitution', async () => {
    remote.mockRejectedValue(new Error('private upstream details'));
    for (const key of ['sb_publishable_test', 'sb_secret_test', '']) {
      vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', key);
      const res = response();
      expect(await requireStudioUser(req as any, res as any)).toBeNull();
      expect(res.status).toHaveBeenCalledWith(503);
      expect(JSON.stringify(res.json.mock.calls)).not.toContain('upstream');
    }
    expect(remote).toHaveBeenCalledTimes(1);
  });
  it.each([financial, invoice])('does not trust user-editable roles on financial endpoints', async handler => {
    remote.mockResolvedValue(Response.json({ ...account, user_metadata: { studio_admin: true } }));
    const res = response();
    await handler({ ...req, headers: { ...req.headers, 'x-studio-authorization': 'Bearer studio' } } as any, res as any);
    expect(remote.mock.calls[0][1].headers.Authorization).toBe('Bearer studio');
    expect(res.status).toHaveBeenCalledWith(403);
  });
  it('permits a server-assigned staff role to proceed to the Firebase layer', async () => {
    remote.mockResolvedValue(Response.json({ ...account, app_metadata: { studio_admin: true } }));
    const request = { headers: { 'x-studio-authorization': 'Bearer staff' } };
    expect(await requireStudioUser(request as any, response() as any, true)).toMatchObject({ isAdmin: true });
  });
  it('rejects billing IDs belonging to another account, including ones in user metadata', async () => {
    remote.mockResolvedValue(Response.json({ ...account, app_metadata: { stripe_customer_id: 'cus_own' },
      user_metadata: { stripe_customer_id: 'cus_other' } }));
    const res = response();
    await portal({ ...req, body: { customerId: 'cus_other' } } as any, res as any);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
