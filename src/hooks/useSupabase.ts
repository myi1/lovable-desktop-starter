import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from '@/contexts/auth-context';
import { supabase } from '@/lib/supabase';

export { supabase };

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
