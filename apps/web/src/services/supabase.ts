import { createClient, type User as SupabaseUser, type Session } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tsametyanlqpyipfbpyr.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey!, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Authentication is not configured yet. Add VITE_SUPABASE_PUBLISHABLE_KEY to the Vercel Production environment and redeploy.');
  }
  return supabase;
}

export function getAuthProfile(user: SupabaseUser | null) {
  if (!user) return null;
  const fullName = user.user_metadata?.full_name || user.user_metadata?.name || '';
  const username = user.user_metadata?.username || fullName || user.email?.split('@')[0] || 'Learner';
  return {
    id: user.id,
    email: user.email || '',
    username,
    fullName,
    avatarUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
    createdAt: user.created_at,
  };
}

export function authRedirect(path: string) {
  return `${window.location.origin}${path}`;
}

export type { Session, SupabaseUser };
