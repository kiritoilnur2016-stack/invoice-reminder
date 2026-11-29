import { createSupabaseClient } from '@/supabase-clients/server';
import { redirect } from 'next/navigation';
import { cache } from 'react';

export const getCachedLoggedInVerifiedSupabaseUser = cache(async () => {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect('/login');
  }

  return { user: data.user };
});

export const getCachedLoggedInSupabaseUser = cache(async () => {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session?.user) {
    redirect('/login');
  }

  return data.session.user;
});

export const getCachedLoggedInUserClaims = cache(async () => {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect('/login');
  }

  return data.claims;
});

export const getCachedIsUserLoggedIn = cache(async () => {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();

  return !error && Boolean(data?.claims?.sub);
});

export const getCachedLoggedInUserId = cache(async () => {
  const claims = await getCachedLoggedInUserClaims();
  return claims.sub;
});
