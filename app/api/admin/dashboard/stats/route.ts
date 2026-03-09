import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET() {
  try {
    // Total exams
    const totalExamsResult = await runQuery(
      'SELECT COUNT(*) as count FROM exams'
    );
    const totalExams = totalExamsResult[0]?.count || 0;

    // Active students (students who have started at least one exam)
    const activeStudentsResult = await runQuery(
      `SELECT COUNT(DISTINCT studentId) as count 
       FROM student_exams 
       WHERE status IN ('in_progress', 'submitted', 'graded')`
    );
    const activeStudents = activeStudentsResult[0]?.count || 0;

    // Total teachers
    const teachersResult = await runQuery(
      `SELECT COUNT(*) as count FROM users WHERE role = 'teacher'`
    );
    const totalTeachers = teachersResult[0]?.count || 0;

    // Upcoming/Published exams
    const upcomingExamsResult = await runQuery(
      `SELECT COUNT(*) as count FROM exams WHERE status = 'published'`
    );
    const upcomingExams = upcomingExamsResult[0]?.count || 0;

    // Recent submissions (last 7 days)
    const recentSubmissionsResult = await runQuery(
      `SELECT COUNT(*) as count 
       FROM student_exams 
       WHERE status = 'submitted' 
       AND submittedTime >= datetime('now', '-7 days')`
    );
    const recentSubmissions = recentSubmissionsResult[0]?.count || 0;

    // Exams this week
    const examsThisWeekResult = await runQuery(
      `SELECT COUNT(*) as count 
       FROM exams 
       WHERE createdAt >= datetime('now', '-7 days')`
    );
    const examsThisWeek = examsThisWeekResult[0]?.count || 0;

    return NextResponse.json({
      totalExams,
      activeStudents,
      totalTeachers,
      upcomingExams,
      recentSubmissions,
      examsThisWeek
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}