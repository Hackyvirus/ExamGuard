// app/api/admin/exam-results/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter') || 'all';

    let statusCondition = '';
    if (filter === 'submitted') {
      statusCondition = "AND se.status = 'submitted'";
    } else if (filter === 'graded') {
      statusCondition = "AND se.status = 'graded'";
    } else {
      statusCondition = "AND se.status IN ('submitted', 'graded')";
    }

    const results = await runQuery(
      `SELECT 
        se.id,
        se.totalScore,
        se.cheatingScore,
        se.status,
        se.submittedTime,
        u.fullName as studentName,
        u.email as studentEmail,
        e.title as examTitle,
        e.totalMarks
      FROM student_exams se
      INNER JOIN users u ON se.studentId = u.id
      INNER JOIN exams e ON se.examId = e.id
      WHERE 1=1 ${statusCondition}
      ORDER BY se.submittedTime DESC`
    );

    // Calculate percentage for each result
    const formattedResults = results.map((result: any) => ({
      ...result,
      percentage: result.totalMarks > 0 
        ? (result.totalScore / result.totalMarks) * 100 
        : 0
    }));

    return NextResponse.json(formattedResults);
  } catch (error) {
    console.error('Error fetching exam results:', error);
    return NextResponse.json(
      { error: 'Failed to fetch exam results' },
      { status: 500 }
    );
  }
}