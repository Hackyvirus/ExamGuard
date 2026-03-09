import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");

  if (!studentId) return NextResponse.json({ error: "Missing studentId" });

  const grades = await runQuery(`
    SELECT 
      se.id AS studentExamId,
      se.totalScore,
      se.status,
      e.title,
      e.totalMarks,
      e.passingMarks
    FROM student_exams se
    JOIN exams e ON e.id = se.examId
    WHERE se.studentId = ?
  `, [studentId]);

  return NextResponse.json({ grades });
}
