import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../theme';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Admin' }, logout: vi.fn() }),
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

describe('Lists Page', () => {
  it('renders lists page title', async () => {
    const { default: Lists } = await import('../pages/Lists');
    renderWithProviders(<Lists />);
    expect(screen.getAllByText('Lists').length).toBeGreaterThan(0);
  });

  it('shows mock subscriber lists', async () => {
    const { default: Lists } = await import('../pages/Lists');
    renderWithProviders(<Lists />);
    await waitFor(() => {
      expect(screen.getByText('Main Subscribers')).toBeInTheDocument();
    });
  });

  it('opens create dialog when New List is clicked', async () => {
    const { default: Lists } = await import('../pages/Lists');
    renderWithProviders(<Lists />);
    const btn = screen.getByText('New List');
    fireEvent.click(btn);
    await waitFor(() => {
      expect(screen.getByText('Create New List')).toBeInTheDocument();
    });
  });

  it('shows private list chip in create dialog', async () => {
    const { default: Lists } = await import('../pages/Lists');
    renderWithProviders(<Lists />);
    fireEvent.click(screen.getByText('New List'));
    await waitFor(() => {
      expect(screen.getByText(/visible only to you/)).toBeInTheDocument();
    });
  });

  it('closes dialog on cancel', async () => {
    const { default: Lists } = await import('../pages/Lists');
    renderWithProviders(<Lists />);
    fireEvent.click(screen.getByText('New List'));
    await waitFor(() => screen.getByText('Create New List'));
    fireEvent.click(screen.getByText('Cancel'));
    await waitFor(() => {
      expect(screen.queryByText('Create New List')).not.toBeInTheDocument();
    });
  });
});
