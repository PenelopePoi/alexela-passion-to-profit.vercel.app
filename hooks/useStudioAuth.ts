import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { studioAuth } from '../services/studioAuth';

export type StudioAuthState =
  | { status: 'checking' | 'guest' | 'unavailable' | 'invalid'; user: null }
  | { status: 'verified'; user: User };

export function useStudioAuth() {
  const [epoch, setEpoch] = useState(0);
  const [state, publish] = useState<StudioAuthState>({ status: 'checking', user: null });

  useEffect(() => {
    let lastId: string | undefined;
    function setState(next: StudioAuthState) {
      if (next.status !== 'checking') {
        if (lastId && lastId !== next.user?.id) {
          // Remount the workspace on logout and account changes. This also
          // discards outstanding work tied to the previous account.
          setEpoch(value => value + 1);
          void import('../firebase').then(({ logout }) => logout()).catch(() => {});
        }
        lastId = next.user?.id;
      }
      publish(next);
    }
    const auth = studioAuth;
    if (!auth) {
      setState({ status: 'unavailable', user: null });
      return;
    }
    let revision = 0;
    let expiry: ReturnType<typeof setTimeout>;
    let verifiedToken: string | undefined;
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      const token = session?.access_token;
      if (token && token === verifiedToken && event === 'SIGNED_IN') return;
      const current = ++revision;
      clearTimeout(expiry);
      verifiedToken = undefined;
      if (!token || !session.expires_at || session.expires_at * 1000 <= Date.now()) {
        setState({ status: token ? 'invalid' : 'guest', user: null });
        return;
      }
      const expires = session.expires_at * 1000;
      // Recheck new tokens without losing work during automatic token renewal.
      if (event !== 'TOKEN_REFRESHED') setState({ status: 'checking', user: null });
      expiry = setTimeout(() => {
        ++revision;
        verifiedToken = undefined;
        setState({ status: 'invalid', user: null });
      }, expires - Date.now());

      // Run outside the auth callback lock. Late responses must never restore a
      // logged-out or switched account, even when the network is slow.
      queueMicrotask(async () => {
        if (current !== revision) return;
        try {
          const { data, error } = await auth.getUser(token);
          if (current !== revision) return;
          const user = data.user;
          if (!error && user?.id && user.email_confirmed_at && !user.is_anonymous && expires > Date.now()) {
            verifiedToken = token;
            setState({ status: 'verified', user });
            return;
          }
        } catch { /* Fail closed even on network errors. */ }
        if (current === revision) setState({ status: 'invalid', user: null });
      });
    });
    return () => {
      ++revision;
      clearTimeout(expiry);
      subscription.unsubscribe();
    };
  }, []);

  return { state, epoch };
}
