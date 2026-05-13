import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../theme';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Admin', email: 'admin@test.com' }, logout: vi.fn() }),
}));

vi.mock('../context/NotifyContext', () => ({
  useNotify: () => ({ notify: vi.fn() }),
}));

const renderWithProviders = (ui) =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </MemoryRouter>
  );

describe('Settings Page', () => {
  it('renders settings page', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    expect(screen.getAllByText('Settings').length).toBeGreaterThan(0);
  });

  it('shows SMTP tab by default', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    await waitFor(() => {
      expect(screen.getByText('Email Sending Configuration')).toBeInTheDocument();
    });
  });

  it('shows SMTP provider dropdown', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    await waitFor(() => {
      expect(screen.getAllByText('Provider').length).toBeGreaterThan(0);
    });
  });

  it('shows Organization tab', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    expect(screen.getByText('Organization')).toBeInTheDocument();
  });

  it('shows Security tab', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    expect(screen.getByText('Security')).toBeInTheDocument();
  });

  it('switches to Security tab and shows GPG section', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    const tabs = screen.getAllByRole('tab');
    const securityTab = tabs.find(t => t.textContent.includes('Security'));
    if (securityTab) fireEvent.click(securityTab);
    await waitFor(() => {
      expect(screen.getAllByText('GPG Public Key').length).toBeGreaterThan(0);
    });
  });

  it('shows Save Settings button', async () => {
    const { default: Settings } = await import('../pages/Settings');
    renderWithProviders(<Settings />);
    await waitFor(() => {
      expect(screen.getByText('Save Settings')).toBeInTheDocument();
    });
  });
});
