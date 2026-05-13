import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import theme from '../theme';

// Mock auth context
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Test User', email: 'test@example.com' },
    loading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('../context/NotifyContext', () => ({
  useNotify: () => ({ notify: vi.fn() }),
}));

const renderWithProviders = (ui) =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {ui}
      </ThemeProvider>
    </MemoryRouter>
  );

describe('Dashboard Page', () => {
  it('renders without crashing', async () => {
    const { default: Dashboard } = await import('../pages/Dashboard');
    renderWithProviders(<Dashboard />);
    expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
  });

  it('shows stat cards', async () => {
    const { default: Dashboard } = await import('../pages/Dashboard');
    renderWithProviders(<Dashboard />);
    await waitFor(() => {
      expect(screen.getByText('Total Subscribers')).toBeInTheDocument();
    });
  });

  it('renders chart section heading', async () => {
    const { default: Dashboard } = await import('../pages/Dashboard');
    renderWithProviders(<Dashboard />);
    await waitFor(() => {
      expect(screen.getByText('Campaign Performance')).toBeInTheDocument();
    });
  });

  it('shows Recent Activity section', async () => {
    const { default: Dashboard } = await import('../pages/Dashboard');
    renderWithProviders(<Dashboard />);
    await waitFor(() => {
      expect(screen.getByText('Recent Activity')).toBeInTheDocument();
    });
  });
});
