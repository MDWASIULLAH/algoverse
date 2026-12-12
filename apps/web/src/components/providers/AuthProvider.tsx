import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AuthError } from '@supabase/supabase-js';
import { isSupabaseConfigured, requireSupabase, getAuthProfile, authRedirect, type SupabaseUser } from '../../services/supabase';
import { useAuthStore } from '../../stores/authStore';

type AuthProfile = NonNullable<ReturnType<typeof getAuthProfile>>;
type RegisterInput = { email: string; password: string; name?: string; fullName?: string; username?: string };
interface AuthContextType {
  user: AuthProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  login: (data: { email: string; password: string }) => Promise<void>;
  register: (data: RegisterInput) => Promise<{ needsEmailVerification: boolean }>;
  signInWithGoogle: () => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

function explainAuthError(error: AuthError) {
  if (/email not confirmed/i.test(error.message)) return 'Please verify your email using the link we sent before signing in.';
  if (/invalid login credentials/i.test(error.message)) return 'Email or password is incorrect.';
  if (/user already registered/i.test(error.message)) return 'An account already exists for this email. Try signing in instead.';
  return error.message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) { setIsLoading(false); return; }
    const client = requireSupabase();
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setIsLoading(false);
    });
    void client.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setIsLoading(false);
    }).catch(() => setIsLoading(false));
    return () => subscription.unsubscribe();
  }, []);

  const profile = useMemo(() => getAuthProfile(user), [user]);
  useEffect(() => {
    useAuthStore.setState({
      user: profile as never,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: Boolean(profile),
      isLoading,
      error: null,
    });
  }, [profile, isLoading]);

  const value: AuthContextType = {
    user: profile,
    isAuthenticated: Boolean(user),
    isLoading,
    isConfigured: isSupabaseConfigured,
    async login({ email, password }) {
      const { error } = await requireSupabase().auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new Error(explainAuthError(error));
    },
    async register({ email, password, name, fullName, username }) {
      const displayName = fullName || name || username || '';
      const { data, error } = await requireSupabase().auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: authRedirect('/auth/callback?next=%2Fdashboard'),
          data: { full_name: displayName, username: username || displayName },
        },
      });
      if (error) throw new Error(explainAuthError(error));
      return { needsEmailVerification: !data.session };
    },
    async signInWithGoogle() {
      const { error } = await requireSupabase().auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: authRedirect('/auth/callback?next=%2Fdashboard'),
          queryParams: { prompt: 'select_account' },
        },
      });
      if (error) throw new Error(explainAuthError(error));
    },
    async resendVerification(email) {
      const { error } = await requireSupabase().auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: authRedirect('/auth/callback?next=%2Fdashboard') } });
      if (error) throw new Error(explainAuthError(error));
    },
    async requestPasswordReset(email) {
      const { error } = await requireSupabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: authRedirect('/auth/callback?next=%2Freset-password') });
      if (error) throw new Error(explainAuthError(error));
    },
    async updatePassword(password) {
      const { error } = await requireSupabase().auth.updateUser({ password });
      if (error) throw new Error(explainAuthError(error));
    },
    async logout() {
      const { error } = await requireSupabase().auth.signOut({ scope: 'local' });
      if (error) throw new Error(explainAuthError(error));
    },
    async refreshUser() {
      const { data, error } = await requireSupabase().auth.getUser();
      if (error) throw new Error(explainAuthError(error));
      setUser(data.user);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
