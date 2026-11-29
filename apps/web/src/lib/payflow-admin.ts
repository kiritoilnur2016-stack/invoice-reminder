import 'server-only';

import { redirect } from 'next/navigation';
import { createSupabaseClient } from '@/supabase-clients/server';
import { createSupabaseAdminClient } from '@/supabase-clients/admin';

export async function requirePayFlowAdmin() {
  const supabase = await createSupabaseClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const admin = createSupabaseAdminClient();

  const { data, error } = await admin
    .from('payflow_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) {
    redirect('/dashboard');
  }

  return { admin, user };
}
