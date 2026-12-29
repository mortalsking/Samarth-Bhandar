import { supabase } from '../lib/supabase';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  id: string;
  email: string | null;
  fullName: string;
  phone: string;
  role: UserRole;
}

function ensureSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env.local.',
    );
  }
  return supabase;
}

export async function signInWithEmail(email: string, password: string) {
  const client = ensureSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(args: {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}) {
  const client = ensureSupabase();
  const { data, error } = await client.auth.signUp({
    email: args.email.trim(),
    password: args.password,
    options: {
      data: {
        full_name: args.fullName.trim(),
        phone: args.phone?.trim() ?? '',
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, phone, role')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    return {
      id: user.id,
      email: user.email ?? null,
      fullName: (user.user_metadata?.full_name as string) ?? '',
      phone: (user.user_metadata?.phone as string) ?? '',
      role: 'customer',
    };
  }

  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name ?? '',
    phone: data.phone ?? '',
    role: data.role === 'admin' ? 'admin' : 'customer',
  };
}
