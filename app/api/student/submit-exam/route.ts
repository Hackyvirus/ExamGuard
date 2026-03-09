// app/api/student/submit-exam/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runUpdate, runQuery } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentExamId, answers, violations } = body;

    console.log('📥 Submit exam request:', { studentExamId, answersCount: answers?.length, violations });

    if (!studentExamId || !answers) {
      return NextResponse.json(
        { error: 'Missing studentExamId or answers' },
        { status: 400 }
      );
    }

    // Get exam details for this student exam
    const studentExam = await runQuery(
      'SELECT examId FROM student_exams WHERE id = ?',
      [studentExamId]
    );

    if (studentExam.length === 0) {
      console.error('❌ Student exam not found:', studentExamId);
      return NextResponse.json(
        { error: 'Student exam not found' },
        { status: 404 }
      );
    }

    const examId = studentExam[0].examId;
    console.log('✅ Found exam:', examId);

    // Fetch all questions with correct answers
    const questions = await runQuery(
      'SELECT id, type, marks, correctAnswer, options FROM questions WHERE examId = ?',
      [examId]
    );

    console.log('✅ Found questions:', questions.length);

    let totalScore = 0;
    let gradedCount = 0;
    let pendingCount = 0;

    // Save each answer and calculate score
    for (const answer of answers) {
      const question = questions.find((q: any) => q.id === answer.questionId);
      if (!question) {
        console.warn('⚠️ Question not found:', answer.questionId);
        continue;
      }

      let isCorrect: boolean | null = null;
      let marksObtained = 0;

      // Auto-grade MCQ questions
      if (question.type === 'mcq' && question.correctAnswer) {
        isCorrect = answer.answer.trim() === question.correctAnswer.trim();
        marksObtained = isCorrect ? question.marks : 0;
        totalScore += marksObtained;
        gradedCount++;
        console.log(`✅ Graded MCQ Q${answer.questionId}:`, { isCorrect, marksObtained });
      }
      // For coding and descriptive, marks will be assigned manually later
      else {
        isCorrect = null; // Pending manual grading
        marksObtained = 0;
        pendingCount++;
        console.log(`⏳ Pending manual grading Q${answer.questionId}`);
      }

      // Insert answer - SQLite uses datetime('now'), MySQL uses NOW()
      try {
        await runUpdate(
          `INSERT INTO student_answers 
           (studentExamId, questionId, answer, marksObtained, isCorrect, submittedAt) 
           VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
          [studentExamId, answer.questionId, answer.answer, marksObtained, isCorrect]
        );
      } catch (err) {
        console.error('❌ Error inserting answer:', err);
        // Try alternate syntax for different DB
        await runUpdate(
          `INSERT INTO student_answers 
           (studentExamId, questionId, answer, marksObtained, isCorrect) 
           VALUES (?, ?, ?, ?, ?)`,
          [studentExamId, answer.questionId, answer.answer, marksObtained, isCorrect]
        );
      }
    }

    // Update student exam with submission details
    // SQLite uses datetime('now'), MySQL uses NOW()
    try {
      await runUpdate(
        `UPDATE student_exams 
         SET status = 'submitted', 
             submittedTime = CURRENT_TIMESTAMP,
             totalScore = ?,
             cheatingScore = ?
         WHERE id = ?`,
        [totalScore, violations || 0, studentExamId]
      );
    } catch (err) {
      console.error('❌ Error updating student_exams:', err);
      // Try SQLite syntax
      await runUpdate(
        `UPDATE student_exams 
         SET status = 'submitted', 
             submittedTime = datetime('now'),
             totalScore = ?,
             cheatingScore = ?
         WHERE id = ?`,
        [totalScore, violations || 0, studentExamId]
      );
    }

    console.log('✅ Exam submitted successfully:', {
      studentExamId,
      totalScore,
      answersCount: answers.length,
      gradedCount,
      pendingCount,
      violations
    });

    return NextResponse.json({
      success: true,
      totalScore,
      gradedCount,
      pendingCount,
      message: 'Exam submitted successfully'
    });
  } catch (error) {
    console.error('❌ Error submitting exam:', error);
    return NextResponse.json(
      { 
        error: 'Failed to submit exam', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}