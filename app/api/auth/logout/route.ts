import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/session';

export async function POST() {
  try {
    console.log('  Logout request received');
    await clearSessionCookie();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('  Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
