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

describe('Templates Page', () => {
  it('renders templates page', async () => {
    const { default: Templates } = await import('../pages/Templates');
    renderWithProviders(<Templates />);
    expect(screen.getAllByText('Templates').length).toBeGreaterThan(0);
  });

  it('shows template cards', async () => {
    const { default: Templates } = await import('../pages/Templates');
    renderWithProviders(<Templates />);
    await waitFor(() => {
      expect(screen.getByText('Welcome Email')).toBeInTheDocument();
      expect(screen.getByText('Monthly Newsletter')).toBeInTheDocument();
    });
  });

  it('shows New Template button', async () => {
    const { default: Templates } = await import('../pages/Templates');
    renderWithProviders(<Templates />);
    expect(screen.getByText('New Template')).toBeInTheDocument();
  });

  it('opens template editor dialog', async () => {
    const { default: Templates } = await import('../pages/Templates');
    renderWithProviders(<Templates />);
    fireEvent.click(screen.getByText('New Template'));
    await waitFor(() => {
      expect(screen.getAllByText('Create Template').length).toBeGreaterThan(0);
    });
  });

  it('shows merge tags hint in editor', async () => {
    const { default: Templates } = await import('../pages/Templates');
    renderWithProviders(<Templates />);
    fireEvent.click(screen.getByText('New Template'));
    await waitFor(() => {
      expect(screen.getByText(/Available merge tags/)).toBeInTheDocument();
    });
  });

  it('shows category chips on template cards', async () => {
    const { default: Templates } = await import('../pages/Templates');
    renderWithProviders(<Templates />);
    await waitFor(() => {
      expect(screen.getByText('Onboarding')).toBeInTheDocument();
    });
  });
});
