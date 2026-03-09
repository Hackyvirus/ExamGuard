// app/api/exams/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const examId = params.id;

    const exams = await runQuery(
      `SELECT 
        id, title, description, duration, totalMarks, 
        passingMarks, status, instructions, negativeMarking,
        allowedAttempts, startTime, endTime
       FROM exams 
       WHERE id = ?`,
      [examId]
    );

    if (exams.length === 0) {
      return NextResponse.json(
        { error: 'Exam not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(exams[0]);
  } catch (error) {
    console.error('Error fetching exam:', error);
    return NextResponse.json(
      { error: 'Failed to fetch exam' },
      { status: 500 }
    );
  }
}