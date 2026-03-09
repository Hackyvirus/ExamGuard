// app/api/teacher/exam-submissions/[examId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { examId: string } }
) {
  try {
    const examId = parseInt(params.examId);

    // Get all submissions for this exam with student details
    const submissions = await runQuery(
      `SELECT 
        se.id,
        se.status,
        se.startTime,
        se.submittedTime,
        se.totalScore,
        se.cheatingScore,
        u.fullName as studentName,
        u.email as studentEmail,
        e.totalMarks
      FROM student_exams se
      JOIN users u ON se.studentId = u.id
      JOIN exams e ON se.examId = e.id
      WHERE se.examId = ?
      ORDER BY se.submittedTime DESC`,
      [examId]
    );

    return NextResponse.json(submissions);
  } catch (error) {
    console.error('Error fetching exam submissions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}