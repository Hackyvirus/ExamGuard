import { NextRequest, NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const examId = searchParams.get('examId');

    if (!examId) {
      return NextResponse.json(
        { error: 'Exam ID required' },
        { status: 400 }
      );
    }

    // Get exam stats
    const examStats = await runQuery(`
      SELECT 
        e.title,
        e.totalMarks,
        COUNT(se.id) as totalAttempts,
        SUM(CASE WHEN se.status = 'submitted' THEN 1 ELSE 0 END) as completed,
        AVG(se.totalScore) as avgScore
      FROM exams e
      LEFT JOIN student_exams se ON e.id = se.examId
      WHERE e.id = ?
      GROUP BY e.id
    `, [examId]);

    // Get score distribution
    const scoreDistribution = await runQuery(`
      SELECT 
        CASE 
          WHEN (totalScore * 100 / ?) >= 90 THEN '90-100'
          WHEN (totalScore * 100 / ?) >= 80 THEN '80-89'
          WHEN (totalScore * 100 / ?) >= 70 THEN '70-79'
          WHEN (totalScore * 100 / ?) >= 60 THEN '60-69'
          ELSE 'Below 60'
        END as scoreRange,
        COUNT(*) as count
      FROM student_exams
      WHERE examId = ? AND status = 'submitted'
      GROUP BY scoreRange
      ORDER BY scoreRange DESC
    `, [
      examStats[0]?.totalMarks || 100,
      examStats[0]?.totalMarks || 100,
      examStats[0]?.totalMarks || 100,
      examStats[0]?.totalMarks || 100,
      examId
    ]);

    // Get cheating violations
    const violations = await runQuery(`
      SELECT violationType, COUNT(*) as count, severity
      FROM cheating_reports
      WHERE studentExamId IN (
        SELECT id FROM student_exams WHERE examId = ?
      )
      GROUP BY violationType
    `, [examId]);

    return NextResponse.json({
      stats: examStats[0],
      scoreDistribution,
      violations,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
