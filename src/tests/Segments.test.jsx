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

describe('Segments Page', () => {
  it('renders segments page', async () => {
    const { default: Segments } = await import('../pages/Segments');
    renderWithProviders(<Segments />);
    expect(screen.getAllByText('Segments').length).toBeGreaterThan(0);
  });

  it('displays existing segments', async () => {
    const { default: Segments } = await import('../pages/Segments');
    renderWithProviders(<Segments />);
    await waitFor(() => {
      expect(screen.getByText('Active Openers')).toBeInTheDocument();
      expect(screen.getByText('VIP Users')).toBeInTheDocument();
    });
  });

  it('shows rule chips on each segment', async () => {
    const { default: Segments } = await import('../pages/Segments');
    renderWithProviders(<Segments />);
    await waitFor(() => {
      expect(screen.getByText(/opens_count greater than/)).toBeInTheDocument();
    });
  });

  it('opens create segment dialog', async () => {
    const { default: Segments } = await import('../pages/Segments');
    renderWithProviders(<Segments />);
    fireEvent.click(screen.getByText('New Segment'));
    await waitFor(() => {
      // Dialog title (h2) - use role
      const headings = screen.getAllByText('Create Segment');
      expect(headings.length).toBeGreaterThan(0);
      expect(screen.getByText('Filter Rules')).toBeInTheDocument();
    });
  });

  it('can add additional filter rules', async () => {
    const { default: Segments } = await import('../pages/Segments');
    renderWithProviders(<Segments />);
    fireEvent.click(screen.getByText('New Segment'));
    await waitFor(() => screen.getByText('+ Add Rule'));
    fireEvent.click(screen.getByText('+ Add Rule'));
    await waitFor(() => {
      const selects = screen.getAllByRole('combobox');
      expect(selects.length).toBeGreaterThan(2);
    });
  });
});
