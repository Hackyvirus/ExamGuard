import { NextRequest, NextResponse } from 'next/server';
import { Database } from 'sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'exam.db');

function getDb() {
  return new (require('sqlite3').Database)(dbPath);
}

export async function GET(request: NextRequest) {
  return new Promise((resolve) => {
    const db = getDb();

    db.all('SELECT * FROM exams WHERE status = ?', ['published'], (err, exams) => {
      if (err) {
        console.error('  Error fetching exams:', err);
        db.close();
        resolve(NextResponse.json({ error: 'Failed to fetch exams' }, { status: 500 }));
        return;
      }

      console.log('  Exams fetched:', exams?.length || 0);
      db.close();
      resolve(NextResponse.json(exams || [], { status: 200 }));
    });
  });
}
