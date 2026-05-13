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

describe('Campaigns Page', () => {
  it('renders campaigns page', async () => {
    const { default: Campaigns } = await import('../pages/Campaigns');
    renderWithProviders(<Campaigns />);
    expect(screen.getAllByText('Campaigns').length).toBeGreaterThan(0);
  });

  it('shows campaign list in table', async () => {
    const { default: Campaigns } = await import('../pages/Campaigns');
    renderWithProviders(<Campaigns />);
    await waitFor(() => {
      expect(screen.getByText('Summer Sale 2024')).toBeInTheDocument();
    });
  });

  it('shows status chips in table', async () => {
    const { default: Campaigns } = await import('../pages/Campaigns');
    renderWithProviders(<Campaigns />);
    await waitFor(() => {
      expect(screen.getAllByText('Sent').length).toBeGreaterThan(0);
    });
  });

  it('opens stepper dialog on New Campaign', async () => {
    const { default: Campaigns } = await import('../pages/Campaigns');
    renderWithProviders(<Campaigns />);
    fireEvent.click(screen.getByText('New Campaign'));
    await waitFor(() => {
      expect(screen.getByText('Create Campaign')).toBeInTheDocument();
      expect(screen.getByText('Basic Info')).toBeInTheDocument();
    });
  });

  it('can click Draft tab', async () => {
    const { default: Campaigns } = await import('../pages/Campaigns');
    renderWithProviders(<Campaigns />);
    // Find the tab role elements and click the Draft one
    const tabs = screen.getAllByRole('tab');
    const draftTab = tabs.find(t => t.textContent.includes('Draft'));
    if (draftTab) fireEvent.click(draftTab);
    // After clicking draft tab, Summer Sale (sent) should not be visible
    await waitFor(() => {
      expect(screen.queryByText('Summer Sale 2024')).not.toBeInTheDocument();
    });
  });

  it('shows open rate column header', async () => {
    const { default: Campaigns } = await import('../pages/Campaigns');
    renderWithProviders(<Campaigns />);
    expect(screen.getByText('Open Rate')).toBeInTheDocument();
  });
});
