import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get("examId");

    if (!examId) {
      return NextResponse.json({ error: "Missing examId" }, { status: 400 });
    }

    const submissions = await runQuery(`
      SELECT 
        se.id AS studentExamId,
        se.totalScore,
        se.status,
        se.submittedTime,
        u.fullName,
        u.email,
        u.className
      FROM student_exams se
      JOIN users u ON u.id = se.studentId
      WHERE se.examId = ?
      ORDER BY se.submittedTime DESC
    `, [examId]);

    return NextResponse.json({ submissions });
  } catch (err) {
    console.error("Error fetching submissions:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
