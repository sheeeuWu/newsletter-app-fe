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

describe('Automation Page', () => {
  it('renders automation title', async () => {
    const { default: Automation } = await import('../pages/Automation');
    renderWithProviders(<Automation />);
    expect(screen.getAllByText('Automation').length).toBeGreaterThan(0);
  });

  it('shows automation cards', async () => {
    const { default: Automation } = await import('../pages/Automation');
    renderWithProviders(<Automation />);
    await waitFor(() => {
      expect(screen.getByText('Welcome Series')).toBeInTheDocument();
      expect(screen.getByText('Birthday Campaign')).toBeInTheDocument();
    });
  });

  it('shows trigger → action flow arrows', async () => {
    const { default: Automation } = await import('../pages/Automation');
    renderWithProviders(<Automation />);
    await waitFor(() => {
      const arrows = screen.getAllByText('→');
      expect(arrows.length).toBeGreaterThan(0);
    });
  });

  it('shows active/paused status chips', async () => {
    const { default: Automation } = await import('../pages/Automation');
    renderWithProviders(<Automation />);
    await waitFor(() => {
      expect(screen.getAllByText('Active').length).toBeGreaterThan(0);
    });
  });

  it('opens create automation dialog', async () => {
    const { default: Automation } = await import('../pages/Automation');
    renderWithProviders(<Automation />);
    fireEvent.click(screen.getByText('New Automation'));
    await waitFor(() => {
      expect(screen.getByText('Create Automation')).toBeInTheDocument();
    });
  });
});
