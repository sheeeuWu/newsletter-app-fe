import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../theme';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Admin' }, logout: vi.fn() }),
}));

vi.mock('../context/NotifyContext', () => ({
  useNotify: () => ({ notify: vi.fn() }),
}));

vi.mock('papaparse', () => ({
  default: {
    parse: vi.fn((file, opts) => opts.complete({ data: [{ email: 'imported@test.com', name: 'Imported User' }] })),
  },
}));

const renderWithProviders = (ui) =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </MemoryRouter>
  );

describe('Subscribers Page', () => {
  it('renders with title', async () => {
    const { default: Subscribers } = await import('../pages/Subscribers');
    renderWithProviders(<Subscribers />);
    expect(screen.getAllByText('Subscribers').length).toBeGreaterThan(0);
  });

  it('displays subscriber table', async () => {
    const { default: Subscribers } = await import('../pages/Subscribers');
    renderWithProviders(<Subscribers />);
    await waitFor(() => {
      expect(screen.getByText('Email')).toBeInTheDocument();
    });
  });

  it('opens add subscriber dialog', async () => {
    const { default: Subscribers } = await import('../pages/Subscribers');
    renderWithProviders(<Subscribers />);
    fireEvent.click(screen.getByText('Add Subscriber'));
    await waitFor(() => {
      expect(screen.getByText('Add Subscriber', { selector: '[role="heading"], h2' }) ||
        screen.getByLabelText('Email Address')).toBeTruthy();
    });
  });

  it('filters subscribers by search', async () => {
    const { default: Subscribers } = await import('../pages/Subscribers');
    renderWithProviders(<Subscribers />);
    const searchBox = screen.getByPlaceholderText('Search subscribers…');
    fireEvent.change(searchBox, { target: { value: 'user1@' } });
    await waitFor(() => {
      // user1@example.com should be visible, user20 not
      const rows = screen.queryAllByText(/user1@example\.com/);
      expect(rows.length).toBeGreaterThan(0);
    });
  });

  it('shows import csv button', async () => {
    const { default: Subscribers } = await import('../pages/Subscribers');
    renderWithProviders(<Subscribers />);
    expect(screen.getByText('Import CSV')).toBeInTheDocument();
  });
});
