import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../theme';

const mockLogin = vi.fn();
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin, user: null, loading: false }),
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

describe('Login Page', () => {
  beforeEach(() => {
    mockLogin.mockReset();
    mockNavigate.mockReset();
  });

  it('renders login form', async () => {
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    expect(screen.getByText('Sign in')).toBeInTheDocument();
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('shows MailFlow brand name', async () => {
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    expect(screen.getAllByText('MailFlow').length).toBeGreaterThan(0);
  });

  it('shows validation errors on empty submit', async () => {
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    fireEvent.click(screen.getByText('Sign In'));
    await waitFor(() => {
      expect(screen.getByText('Email required')).toBeInTheDocument();
    });
  });

  it('shows email validation error for bad email', async () => {
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText('Email Address'), 'notanemail');
    fireEvent.click(screen.getByText('Sign In'));
    await waitFor(() => {
      expect(screen.getByText('Invalid email')).toBeInTheDocument();
    });
  });

  it('navigates to dashboard on demo mode click', async () => {
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    fireEvent.click(screen.getByText('Continue in Demo Mode'));
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('calls login API with correct credentials', async () => {
    mockLogin.mockResolvedValue({});
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText('Email Address'), 'test@test.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    fireEvent.click(screen.getByText('Sign In'));
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({ email: 'test@test.com', password: 'password123' });
    });
  });

  it('shows error alert on failed login', async () => {
    mockLogin.mockRejectedValue({ response: { data: { message: 'Invalid credentials' } } });
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText('Email Address'), 'bad@test.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass');
    fireEvent.click(screen.getByText('Sign In'));
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('password field starts with type password', async () => {
    const { default: Login } = await import('../pages/Login');
    renderWithProviders(<Login />);
    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');
  });
});
