import React, { useState } from 'react';
import { ArrowRight, LogOut } from 'lucide-react';
import type { StudioAuthState } from '../hooks/useStudioAuth';
import { studioAuth } from '../services/studioAuth';

type Mode = 'login' | 'register' | 'forgot' | 'reset';
const titles: Record<Mode, string> = {
  login: 'Welcome back', register: 'Create your account', forgot: 'Reset your password', reset: 'Choose a new password',
};

export function StudioAccess({ auth, reset = false }: { auth: StudioAuthState; reset?: boolean }) {
  const [mode, setMode] = useState<Mode>(reset && auth.user ? 'reset' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const change = (next: Mode) => {
    setMode(next);
    setPassword('');
    setMessage('');
    setError('');
  };
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!studioAuth || busy) return;
    setBusy(true);
    setMessage('');
    setError('');
    const address = email.trim();
    try {
      if (mode === 'reset') {
        const result = await studioAuth.updateUser({ password });
        if (result.error) throw result.error;
        window.location.replace('/dashboard');
      } else if (mode === 'forgot') {
        const result = await studioAuth.resetPasswordForEmail(address, {
          redirectTo: window.location.origin + '/auth/reset',
        });
        if (result.error) throw result.error;
        change('login');
        setMessage('If your email is registered, open the reset link in this browser.');
      } else if (mode === 'register') {
        const result = await studioAuth.signUp({
          email: address, password, options: { emailRedirectTo: window.location.origin + '/dashboard' },
        });
        if (result.error) throw result.error;
        if (!result.data.session) {
          change('login');
          setMessage('Check your inbox for a confirmation link. Open it in this browser, then return to your project.');
        }
      } else {
        const result = await studioAuth.signInWithPassword({ email: address, password });
        if (result.error) throw result.error;
      }
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code === 'email_not_confirmed') setError('Confirm your email before signing in.');
      else if (code === 'invalid_credentials') setError('Check your email and password and try again.');
      else if (code === 'weak_password' || code === 'same_password') setError('Choose a stronger password you haven’t used here before.');
      else if (code === 'email_address_not_authorized') setError('Email delivery is currently limited to the studio team. Please contact the studio.');
      else if (code?.startsWith('over_')) setError('Please wait a few minutes before trying again.');
      else setError('We couldn’t complete your request. Please try again or contact the studio.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-dvh grid place-items-center bg-[#06101d] p-5 font-display text-white">
      <section className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#0c1b2b] p-7 sm:p-10 shadow-xl">
        <a href="/" className="flex items-center gap-3 w-fit text-brand-teal tracking-[.18em] uppercase text-xs">
          <img src="/alexela-logo-display.webp" width="66" height="44" alt="" /> AleXelA Studio
        </a>
        {auth.status === 'checking' ? <p className="my-6" role="status">Checking your session…</p> :
          auth.status === 'unavailable' ? <p className="my-6" role="alert">Studio sign-in is unavailable. Please contact the studio.</p> : <>
          <h1 className="my-6 text-4xl sm:text-5xl">{titles[mode]}</h1>
          {auth.status === 'invalid' && <p className="mb-4 text-orange-200">Your session couldn’t be verified. Please sign in again.</p>}
          {reset && !auth.user && <p className="mb-4 text-orange-200">Open a fresh reset link in the browser where you requested it.</p>}
          <form onSubmit={submit} className="space-y-4">
            {mode !== 'reset' && <label className="block">Email
              <input className="input-premium mt-2" required type="email" autoComplete="email" value={email}
                onChange={e => setEmail(e.target.value)} />
            </label>}
            {mode !== 'forgot' && <label className="block">{mode === 'reset' ? 'New password' : 'Password'}
              <input className="input-premium mt-2" required type="password" value={password}
                minLength={mode === 'login' ? undefined : 8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                onChange={e => setPassword(e.target.value)} />
              {mode !== 'login' && <span className="text-sm text-white/65">Use at least 8 characters.</span>}
            </label>}
            {message && <p role="status" className="text-brand-teal">{message}</p>}
            {error && <p role="alert" className="text-orange-200">{error}</p>}
            <button type="submit" className="btn-primary flex w-full justify-center items-center gap-2 text-sm disabled:opacity-60" disabled={busy}>
              {busy ? 'Please wait…' : ({ login: 'Sign in', register: 'Create account', forgot: 'Send reset link', reset: 'Save password' })[mode]}
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="flex justify-between gap-2 flex-wrap mt-6 text-sm text-brand-teal">
            {mode === 'login' ? <>
              <button disabled={busy} onClick={() => change('register')}>Create account</button>
              <button disabled={busy} onClick={() => change('forgot')}>Forgot password?</button>
            </> : mode !== 'reset' && <button disabled={busy} onClick={() => change('login')}>Back to sign in</button>}
          </div>
        </>}
        <a href="/" className="inline-flex items-center mt-6 text-sm text-white/70 hover:text-white">Back to AleXelA</a>
      </section>
    </main>
  );
}

export function StudioSignOut() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function signOut() {
    setBusy(true);
    setError(false);
    try {
      const result = await studioAuth?.signOut({ scope: 'local' });
      if (!result || result.error) throw new Error();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return <div>
    <button disabled={busy} onClick={signOut} className="flex items-center gap-2 px-3 py-2 text-white text-sm font-display hover:text-brand-teal">
      <LogOut size={16} />Sign out
    </button>
    {error && <p role="alert" className="text-orange-200 text-sm">Sign-out failed. Retry.</p>}
  </div>;
}
