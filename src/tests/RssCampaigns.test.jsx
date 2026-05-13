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

describe('RSS Campaigns Page', () => {
  it('renders RSS Campaigns title', async () => {
    const { default: RssCampaigns } = await import('../pages/RssCampaigns');
    renderWithProviders(<RssCampaigns />);
    expect(screen.getByText('RSS Campaigns')).toBeInTheDocument();
  });

  it('shows feed cards', async () => {
    const { default: RssCampaigns } = await import('../pages/RssCampaigns');
    renderWithProviders(<RssCampaigns />);
    await waitFor(() => {
      expect(screen.getByText('TechCrunch Daily')).toBeInTheDocument();
      expect(screen.getByText('Product Hunt Weekly')).toBeInTheDocument();
    });
  });

  it('shows feed URLs', async () => {
    const { default: RssCampaigns } = await import('../pages/RssCampaigns');
    renderWithProviders(<RssCampaigns />);
    await waitFor(() => {
      expect(screen.getByText('https://techcrunch.com/feed/')).toBeInTheDocument();
    });
  });

  it('shows frequency chips', async () => {
    const { default: RssCampaigns } = await import('../pages/RssCampaigns');
    renderWithProviders(<RssCampaigns />);
    await waitFor(() => {
      expect(screen.getByText('daily')).toBeInTheDocument();
      expect(screen.getByText('weekly')).toBeInTheDocument();
    });
  });

  it('opens Add RSS Feed dialog', async () => {
    const { default: RssCampaigns } = await import('../pages/RssCampaigns');
    renderWithProviders(<RssCampaigns />);
    fireEvent.click(screen.getByText('Add RSS Feed'));
    await waitFor(() => {
      expect(screen.getByText('Add RSS Feed', { selector: 'h2' }) ||
        screen.getByLabelText('RSS Feed URL')).toBeTruthy();
    });
  });
});
