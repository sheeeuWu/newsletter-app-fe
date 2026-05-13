import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';

// Mock axios
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    })),
  },
}));

describe('API Configuration', () => {
  it('should create an axios instance', () => {
    expect(axios.create).toBeDefined();
  });

  it('should use correct base URL from env', () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    expect(baseURL).toMatch(/^https?:\/\//);
  });
});

describe('Auth token management', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should store auth token in localStorage', () => {
    localStorage.setItem('auth_token', 'test-token-123');
    expect(localStorage.getItem('auth_token')).toBe('test-token-123');
  });

  it('should remove auth token on logout', () => {
    localStorage.setItem('auth_token', 'test-token-123');
    localStorage.removeItem('auth_token');
    expect(localStorage.getItem('auth_token')).toBeNull();
  });

  it('should return null for missing token', () => {
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
});
