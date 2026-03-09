// File: app/api/teacher/grade-submission/[submissionId]/route.ts
// This file handles GET and PUT requests for grading a specific submission

import { NextRequest, NextResponse } from 'next/server';
import { runQuery, runUpdate } from '@/lib/db';

// GET: Fetch submission details with questions and answers
export async function GET(
  request: NextRequest,
  { params }: { params: { submissionId: string } }
) {
  try {
    const submissionId = parseInt(params.submissionId);
    
    console.log('Fetching submission ID:', submissionId);

    if (isNaN(submissionId)) {
      return NextResponse.json(
        { error: 'Invalid submission ID' },
        { status: 400 }
      );
    }

    // First, check if submission exists
    const submissionCheck = await runQuery(
      `SELECT id FROM student_exams WHERE id = ?`,
      [submissionId]
    );

    console.log('Submission check result:', submissionCheck);

    if (!submissionCheck || submissionCheck.length === 0) {
      return NextResponse.json(
        { error: 'Submission not found', submissionId },
        { status: 404 }
      );
    }

    // Get submission details with student and exam info
    const submissions = await runQuery(
      `SELECT 
        se.id,
        se.status,
        se.startTime,
        se.submittedTime,
        se.totalScore,
        se.cheatingScore,
        se.studentId,
        se.examId,
        u.fullName as studentName,
        u.email as studentEmail,
        e.title as examTitle,
        e.totalMarks
      FROM student_exams se
      JOIN users u ON se.studentId = u.id
      JOIN exams e ON se.examId = e.id
      WHERE se.id = ?`,
      [submissionId]
    );

    console.log('Submission query result:', submissions);

    if (!submissions || submissions.length === 0) {
      return NextResponse.json(
        { error: 'Submission details not found' },
        { status: 404 }
      );
    }

    const submission = submissions[0];

    // Get all questions with student answers
    const questionsWithAnswers = await runQuery(
      `SELECT 
        q.id as questionId,
        q.questionText,
        q.type,
        q.marks,
        q.options,
        q.correctAnswer,
        q.explanation,
        q.order_index,
        sa.id as answerId,
        sa.answer as studentAnswer,
        sa.marksObtained,
        sa.isCorrect,
        sa.timeSpent
      FROM questions q
      LEFT JOIN student_answers sa ON q.id = sa.questionId AND sa.studentExamId = ?
      WHERE q.examId = ?
      ORDER BY q.order_index`,
      [submissionId, submission.examId]
    );

    console.log('Questions found:', questionsWithAnswers.length);

    // Get cheating reports for this submission
    const cheatingReports = await runQuery(
      `SELECT 
        id,
        violationType,
        severity,
        timestamp,
        duration,
        screenshot_path
      FROM cheating_reports 
      WHERE studentExamId = ? 
      ORDER BY timestamp DESC`,
      [submissionId]
    );

    console.log('Cheating reports found:', cheatingReports.length);

    return NextResponse.json({
      submission,
      questions: questionsWithAnswers,
      cheatingReports
    });
  } catch (error) {
    console.error('Error fetching submission details:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch submission details',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// PUT: Update grades for a submission
export async function PUT(
  request: NextRequest,
  { params }: { params: { submissionId: string } }
) {
  try {
    const submissionId = parseInt(params.submissionId);
    const body = await request.json();
    const { answers, totalScore } = body;

    console.log('Saving grades for submission:', submissionId);
    console.log('Total score:', totalScore);
    console.log('Number of answers:', answers?.length);

    if (!answers || typeof totalScore !== 'number') {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    // Update individual answer marks
    for (const answer of answers) {
      if (!answer.answerId) continue;
      
      console.log('Updating answer:', answer.answerId, 'marks:', answer.marksObtained);
      
      await runUpdate(
        `UPDATE student_answers 
         SET marksObtained = ?, isCorrect = ?
         WHERE id = ?`,
        [
          answer.marksObtained || 0, 
          answer.isCorrect ? 1 : 0, 
          answer.answerId
        ]
      );
    }

    // Update submission status and total score
    await runUpdate(
      `UPDATE student_exams 
       SET status = 'graded', totalScore = ?
       WHERE id = ?`,
      [totalScore, submissionId]
    );

    console.log('Grades saved successfully');

    return NextResponse.json({ 
      success: true,
      message: 'Grades saved successfully',
      totalScore 
    });
  } catch (error) {
    console.error('Error updating grades:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update grades',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}