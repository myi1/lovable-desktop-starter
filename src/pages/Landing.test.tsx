import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Landing from './Landing';

vi.mock('@/hooks/useSupabase', () => ({
  useAuth: () => ({
    session: null,
    user: null,
    loading: false,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
  }),
  supabase: {},
}));

describe('Landing', () => {
  it('renders the Google sign-in button', () => {
    render(<Landing />);
    expect(screen.getByRole('button', { name: /sign in with google/i })).toBeInTheDocument();
  });
});
