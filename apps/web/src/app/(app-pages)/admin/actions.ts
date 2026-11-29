'use server';

import { revalidatePath } from 'next/cache';
import { requirePayFlowAdmin } from '@/lib/payflow-admin';

export async function updateUserPlan(formData: FormData) {
  const { admin, user } = await requirePayFlowAdmin();

  const userId = String(formData.get('userId') ?? '');
  const operation = String(formData.get('operation') ?? '');

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    throw new Error('Invalid user ID');
  }

  if (!['pro', 'extend', 'free'].includes(operation)) {
    throw new Error('Invalid operation');
  }

  const { error } = await admin.rpc('admin_update_user_plan', {
    p_admin_id: user.id,
    p_user_id: userId,
    p_operation: operation,
  });

  if (error) {
    console.error('PayFlow subscription update:', error.code);
    throw new Error('Unable to update subscription');
  }

  revalidatePath('/admin');
  revalidatePath('/dashboard');
}
