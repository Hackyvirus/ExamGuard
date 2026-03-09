import { NextResponse } from "next/server";
import { runUpdate } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentExamId, marks } = body;

    if (!studentExamId || marks === undefined) {
      return NextResponse.json(
        { error: "Missing params" },
        { status: 400 }
      );
    }

    // 1️⃣ Update total score
    await runUpdate(
      `
      UPDATE student_exams
      SET totalScore = ?
      WHERE id = ?
      `,
      [marks, studentExamId]
    );

    // 2️⃣ Mark exam as graded
    await runUpdate(
      `
      UPDATE student_exams
      SET status = 'graded'
      WHERE id = ?
      `,
      [studentExamId]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("GRADE ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
