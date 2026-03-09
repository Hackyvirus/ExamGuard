import { NextRequest, NextResponse } from 'next/server';
import { runUpdate } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { studentExamId, violationType, severity, duration, screenshotPath } = await request.json();

    const result = await runUpdate(
      `INSERT INTO cheating_reports 
       (studentExamId, violationType, severity, duration, screenshot_path) 
       VALUES (?, ?, ?, ?, ?)`,
      [studentExamId, violationType, severity, duration, screenshotPath]
    );

    return NextResponse.json({ success: true, reportId: result.lastID });
  } catch (error) {
    console.error('Proctoring report error:', error);
    return NextResponse.json(
      { error: 'Failed to save report' },
      { status: 500 }
    );
  }
}
