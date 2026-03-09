// app/api/teacher/exams/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // Get user from session/token (you should implement proper auth)
    const authHeader = request.headers.get('authorization');
    // For now, assuming teacher ID is passed or retrieved from session
    
    // Get all exams created by this teacher with submission stats
    const exams = await runQuery(
      `SELECT 
        e.id,
        e.title,
        e.description,
        e.totalMarks,
        e.status,
        e.createdAt,
        COUNT(DISTINCT se.id) as submissionCount,
        COUNT(DISTINCT CASE WHEN se.status = 'submitted' THEN se.id END) as pendingReview
      FROM exams e
      LEFT JOIN student_exams se ON e.id = se.examId
      WHERE e.createdBy = (SELECT id FROM users WHERE role = 'teacher' LIMIT 1)
      GROUP BY e.id
      ORDER BY e.createdAt DESC`
    );

    return NextResponse.json(exams);
  } catch (error) {
    console.error('Error fetching teacher exams:', error);
    return NextResponse.json(
      { error: 'Failed to fetch exams' },
      { status: 500 }
    );
  }
}