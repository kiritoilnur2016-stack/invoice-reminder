
import { createServerClient } from '@supabase/ssr';
import type { EmailOtpType } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') ?? 'magiclink';

  const allowedTypes = [
    'signup',
    'email',
    'magiclink',
    'recovery',
  ];

  const errorUrl = new URL(
    '/auth/auth-code-error',
    req.url
  );

  if (!token_hash || !allowedTypes.includes(type)) {
    return NextResponse.redirect(errorUrl);
  }

  try {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash,
    });

    if (error) {
      return NextResponse.redirect(errorUrl);
    }

    const destination =
      type === 'recovery'
        ? '/update-password'
        : '/dashboard';

    return NextResponse.redirect(
      new URL(destination, req.url)
    );
  } catch {
    return NextResponse.redirect(errorUrl);
  }
}
