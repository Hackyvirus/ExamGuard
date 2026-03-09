// File: app/api/debug/submissions/route.ts
// Temporary debug endpoint to check what's in the database

import { NextRequest, NextResponse } from 'next/server';
import { runQuery } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // Get all student exams
    const allSubmissions = await runQuery(
      `SELECT 
        se.id,
        se.examId,
        se.studentId,
        se.status,
        se.totalScore,
        u.fullName as studentName,
        e.title as examTitle
      FROM student_exams se
      LEFT JOIN users u ON se.studentId = u.id
      LEFT JOIN exams e ON se.examId = e.id
      ORDER BY se.id DESC`
    );

    // Get all exams
    const allExams = await runQuery(
      `SELECT id, title, createdBy, status FROM exams ORDER BY id DESC`
    );

    // Get all users
    const allUsers = await runQuery(
      `SELECT id, fullName, email, role FROM users ORDER BY id DESC`
    );

    // Get all questions
    const allQuestions = await runQuery(
      `SELECT id, examId, questionText, type FROM questions ORDER BY id DESC LIMIT 20`
    );

    // Get all student answers
    const allAnswers = await runQuery(
      `SELECT id, studentExamId, questionId, answer, marksObtained FROM student_answers ORDER BY id DESC LIMIT 20`
    );

    return NextResponse.json({
      message: 'Database debug information',
      counts: {
        submissions: allSubmissions.length,
        exams: allExams.length,
        users: allUsers.length,
        questions: allQuestions.length,
        answers: allAnswers.length
      },
      data: {
        submissions: allSubmissions,
        exams: allExams,
        users: allUsers,
        questions: allQuestions,
        answers: allAnswers
      }
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json(
      { 
        error: 'Debug query failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}