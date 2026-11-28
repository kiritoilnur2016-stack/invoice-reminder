import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { error: 'Automatic reminders temporarily disabled' },
    { status: 503 }
  );
}
