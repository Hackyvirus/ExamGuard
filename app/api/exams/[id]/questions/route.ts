// app/api/exams/[id]/questions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runQuery, runUpdate } from '@/lib/db';

// GET - Fetch all questions for an exam
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const examId = params.id;
    
    const questions = await runQuery(
      'SELECT * FROM questions WHERE examId = ? ORDER BY order_index ASC, id ASC',
      [examId]
    );

    return NextResponse.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}

// POST - Add a new question to an exam
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const examId = params.id;
    const body = await request.json();
    
    const { questionText, type, marks, options, correctAnswer } = body;

    // Validate required fields
    if (!questionText || !type || !marks) {
      return NextResponse.json(
        { error: 'Missing required fields: questionText, type, marks' },
        { status: 400 }
      );
    }

    // Get the next order_index
    const maxOrder = await runQuery(
      'SELECT MAX(order_index) as maxOrder FROM questions WHERE examId = ?',
      [examId]
    );
    const nextOrder = (maxOrder[0]?.maxOrder || 0) + 1;

    // Insert the question
    const result = await runUpdate(
      `INSERT INTO questions 
       (examId, questionText, type, marks, options, correctAnswer, order_index) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        examId,
        questionText,
        type,
        marks,
        options || null,
        correctAnswer || null,
        nextOrder
      ]
    );

    console.log('✅ Question inserted successfully:', result);

    return NextResponse.json({
      success: true,
      questionId: result.lastID || result.insertId,
      message: 'Question added successfully'
    });
  } catch (error) {
    console.error('❌ Error adding question:', error);
    return NextResponse.json(
      { error: 'Failed to add question', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}