import { NextRequest, NextResponse } from 'next/server';
import { runQuery, runUpdate } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';
import { setSessionCookie } from '@/lib/session';

export async function POST(request: NextRequest) {
  try {
    const { email, password, fullName, role, className } = await request.json();

    if (!email || !password || !fullName || !role) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await runQuery('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const result = await runUpdate(
      `INSERT INTO users (email, password, fullName, role, className) VALUES (?, ?, ?, ?, ?)`,
      [email, hashedPassword, fullName, role, className || null]
    );

    const user = {
      id: result.lastID,
      email,
      fullName,
      role,
    };

    const response = NextResponse.json(
      { user, token: generateToken(user) },
      { status: 201 }
    );

    await setSessionCookie(generateToken(user));

    return response;
  } catch (error) {
    console.error('  Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
