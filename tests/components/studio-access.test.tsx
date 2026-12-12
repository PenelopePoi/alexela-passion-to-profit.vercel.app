import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { useStudioAuth } from '../../hooks/useStudioAuth';
import { StudioAccess, StudioSignOut } from '../../components/StudioAccess';
import { isStudioRoute, readProjects, saveProjects } from '../../services/authGuard';

const auth = vi.hoisted(() => ({
  getUser: vi.fn(), signInWithPassword: vi.fn(), signUp: vi.fn(), resetPasswordForEmail: vi.fn(),
  signOut: vi.fn(), onAuthStateChange: vi.fn(), updateUser: vi.fn(),
}));
vi.mock('../../services/studioAuth', () => ({ studioAuth: auth }));
vi.mock('../../firebase', () => ({ logout: vi.fn() }));

const verified = { id: 'one', email_confirmed_at: '2026-01-01', is_anonymous: false };
const cached = { access_token: 'token', expires_at: Math.floor(Date.now()/1000) + 3600, user: { id: 'fake' } } as Session;
let emit: (event: AuthChangeEvent, session: Session | null) => void;
const unsubscribe = vi.fn();
function Gate() {
  const { state } = useStudioAuth();
  return state.user ? <><p>Private {state.user.id}</p><StudioSignOut /></> : <StudioAccess auth={state} />;
}

describe('studio session', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth.onAuthStateChange.mockImplementation(callback => {
      emit = callback;
      return { data: { subscription: { unsubscribe } } };
    });
  });
  afterEach(() => { localStorage.clear(); vi.useRealTimers(); });

  it('protects path and query links, keeping public entry points public', () => {
    for (const path of ['/dashboard', '/projects/', '/login', '/?view=dashboard', '/?view=projects', '/auth/reset']) {
      expect(isStudioRoute(new URL(path, location.origin))).toBe(true);
    }
    for (const path of ['/', '/?p=public', '/?view=consult', '/?view=payment-success', '/?view=chat']) {
      expect(isStudioRoute(new URL(path, location.origin))).toBe(false);
    }
  });
  it('does not treat a cached project or session user as proof of access', async () => {
    localStorage.setItem('brand_projects', '[{"id":"legacy"}]');
    auth.getUser.mockResolvedValue({ data: { user: null }, error: new Error() });
    render(<Gate />);
    expect(screen.getByRole('status')).toHaveTextContent('Checking');
    act(() => emit('INITIAL_SESSION', cached));
    expect(await screen.findByText(/couldn’t be verified/)).toBeInTheDocument();
    expect(screen.queryByText(/Private/)).toBeNull();
    expect(readProjects('one')).toEqual([]);
    saveProjects('one', [{ id: 'project' } as any]);
    expect(readProjects('two')).toEqual([]);
    expect(readProjects('one')).toHaveLength(1);
  });
  it('restores a verified user, clears private UI on logout, and unsubscribes', async () => {
    auth.getUser.mockResolvedValue({ data: { user: verified }, error: null });
    auth.signOut.mockResolvedValue({ error: null });
    const view = render(<Gate />);
    act(() => emit('INITIAL_SESSION', cached));
    expect(await screen.findByText('Private one')).toBeInTheDocument();
    expect(auth.getUser).toHaveBeenCalledWith('token');
    fireEvent.click(screen.getByText('Sign out'));
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    act(() => emit('SIGNED_OUT', null));
    expect(screen.queryByText(/Private/)).toBeNull();
    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    view.unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
  it('prevents late verification from undoing sign-out', async () => {
    let finish!: (value: unknown) => void;
    auth.getUser.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    render(<Gate />);
    act(() => emit('SIGNED_IN', cached));
    await waitFor(() => expect(auth.getUser).toHaveBeenCalled());
    act(() => emit('SIGNED_OUT', null));
    await act(async () => finish({ data: { user: verified }, error: null }));
    expect(screen.queryByText(/Private/)).toBeNull();
  });
  it('locks the workspace at expiry if refresh stops', async () => {
    vi.useFakeTimers();
    auth.getUser.mockResolvedValue({ data: { user: verified }, error: null });
    render(<Gate />);
    await act(async () => emit('INITIAL_SESSION', { ...cached, expires_at: Math.floor(Date.now()/1000) + 5 }));
    expect(screen.getByText('Private one')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.queryByText('Private one')).toBeNull();
  });
  it('keeps registration pending until confirmation and fixes recovery destinations to this origin', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<Gate />);
    act(() => emit('INITIAL_SESSION', null));
    fireEvent.click(screen.getByText('Create account'));
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'person@example.test' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'a-long-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText(/Check your inbox/)).toBeInTheDocument();
    expect(auth.signUp.mock.calls[0][0].options.emailRedirectTo).toBe(location.origin + '/dashboard');
    fireEvent.click(screen.getByText('Forgot password?'));
    fireEvent.click(screen.getByText('Send reset link'));
    expect(await screen.findByText(/If your email/)).toBeInTheDocument();
    expect(auth.resetPasswordForEmail.mock.calls[0][1].redirectTo).toBe(location.origin + '/auth/reset');
  });
});
