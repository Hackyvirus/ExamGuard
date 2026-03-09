// app/api/student/start-exam/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runUpdate, runQuery } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { examId, studentId } = await request.json();

    console.log('📥 Start exam request:', { examId, studentId });

    if (!examId || !studentId) {
      return NextResponse.json(
        { error: 'Missing examId or studentId' },
        { status: 400 }
      );
    }

    // Check if student already has an active attempt for this exam
    const existingAttempt = await runQuery(
      `SELECT id, status FROM student_exams 
       WHERE examId = ? AND studentId = ? 
       ORDER BY createdAt DESC LIMIT 1`,
      [examId, studentId]
    );

    if (existingAttempt.length > 0) {
      const attempt = existingAttempt[0];
      
      // If there's an in-progress attempt, return it
      if (attempt.status === 'in_progress') {
        console.log('✅ Resuming existing exam attempt:', attempt.id);
        return NextResponse.json({
          studentExamId: attempt.id,
          message: 'Resuming existing exam attempt'
        });
      }
      
      // If already submitted, don't allow restart (unless you want to allow multiple attempts)
      if (attempt.status === 'submitted' || attempt.status === 'graded') {
        console.log('⚠️ Exam already completed:', attempt.id);
        return NextResponse.json(
          { error: 'You have already completed this exam' },
          { status: 400 }
        );
      }
    }

    // Create new student exam attempt
    // Try CURRENT_TIMESTAMP first (works for both SQLite and MySQL)
    let result;
    try {
      result = await runUpdate(
        `INSERT INTO student_exams 
         (examId, studentId, status, startTime, cheatingScore, createdAt) 
         VALUES (?, ?, 'in_progress', CURRENT_TIMESTAMP, 0, CURRENT_TIMESTAMP)`,
        [examId, studentId]
      );
    } catch (err) {
      // Fallback to SQLite datetime function
      console.log('Trying SQLite datetime syntax...');
      result = await runUpdate(
        `INSERT INTO student_exams 
         (examId, studentId, status, startTime, cheatingScore) 
         VALUES (?, ?, 'in_progress', datetime('now'), 0)`,
        [examId, studentId]
      );
    }

    const studentExamId = result.lastID || result.insertId;

    console.log('✅ Exam started successfully:', { studentExamId, examId, studentId });

    return NextResponse.json({
      studentExamId,
      message: 'Exam started successfully'
    });
  } catch (error) {
    console.error('❌ Error starting exam:', error);
    return NextResponse.json(
      { 
        error: 'Failed to start exam',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}