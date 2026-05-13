import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Mock the API module
vi.mock('../api', () => ({
  authAPI: {
    me: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

import React from 'react';

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with null user when no token', async () => {
    const { authAPI } = await import('../api');
    authAPI.me.mockRejectedValue(new Error('No token'));

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
  });

  it('fetches user when token exists', async () => {
    localStorage.setItem('auth_token', 'valid-token');
    const { authAPI } = await import('../api');
    authAPI.me.mockResolvedValue({ data: { id: 1, name: 'Test', email: 'test@test.com' } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toEqual({ id: 1, name: 'Test', email: 'test@test.com' });
  });

  it('login stores token and sets user', async () => {
    const { authAPI } = await import('../api');
    authAPI.me.mockRejectedValue(new Error('No token'));
    authAPI.login.mockResolvedValue({
      data: { access_token: 'new-token', user: { id: 2, name: 'Admin' } },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.login({ email: 'a@b.com', password: '123456' });
    });

    expect(localStorage.getItem('auth_token')).toBe('new-token');
    expect(result.current.user).toEqual({ id: 2, name: 'Admin' });
  });

  it('logout clears token and user', async () => {
    localStorage.setItem('auth_token', 'some-token');
    const { authAPI } = await import('../api');
    authAPI.me.mockResolvedValue({ data: { id: 1, name: 'Test' } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.user).not.toBeNull());

    act(() => result.current.logout());

    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(result.current.user).toBeNull();
  });
});
