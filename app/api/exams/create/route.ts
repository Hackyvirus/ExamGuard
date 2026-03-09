import { NextRequest, NextResponse } from 'next/server';
import { Database } from 'sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'exam.db');

function getDb() {
  return new (require('sqlite3').Database)(dbPath);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, duration, totalMarks, passingMarks } = body;

    // Get teacher ID from auth token (you should verify this)
    const token = request.headers.get('Authorization')?.split(' ')[1];
    
    return new Promise((resolve) => {
      const db = getDb();

      // For now, use teacher ID 2 (from seed data)
      const teacherId = 2;

      db.run(
        `INSERT INTO exams (title, description, createdBy, duration, totalMarks, passingMarks, status)
         VALUES (?, ?, ?, ?, ?, ?, 'published')`,
        [title, description, teacherId, duration, totalMarks, passingMarks],
        function (err) {
          if (err) {
            console.error('  Error creating exam:', err);
            db.close();
            resolve(NextResponse.json({ error: 'Failed to create exam' }, { status: 500 }));
            return;
          }

          const examId = this.lastID;
          console.log('  Exam created with ID:', examId);
          db.close();
          resolve(NextResponse.json({ id: examId, message: 'Exam created successfully' }, { status: 201 }));
        }
      );
    });
  } catch (error) {
    console.error('  Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
