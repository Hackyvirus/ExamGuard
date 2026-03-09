import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'exam.db');

let db: sqlite3.Database;

export function getDatabase(): sqlite3.Database {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('  Database connection failed:', err);
      } else {
        console.log('  Connected to SQLite database at:', dbPath);
      }
    });
  }
  return db;
}

export function initializeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    
    database.serialize(() => {
      // Users table
      database.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          fullName TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('admin', 'teacher', 'student')),
          className TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          isActive BOOLEAN DEFAULT 1,
          lastLogin DATETIME
        )
      `);

      // Exams table
      database.run(`
        CREATE TABLE IF NOT EXISTS exams (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          createdBy INTEGER NOT NULL,
          duration INTEGER NOT NULL,
          totalMarks INTEGER NOT NULL,
          passingMarks INTEGER NOT NULL,
          negativeMarking REAL DEFAULT 0,
          allowedAttempts INTEGER DEFAULT 1,
          instructions TEXT,
          status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'closed')),
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          startTime DATETIME,
          endTime DATETIME,
          FOREIGN KEY(createdBy) REFERENCES users(id)
        )
      `);

      // Questions table
      database.run(`
        CREATE TABLE IF NOT EXISTS questions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          examId INTEGER NOT NULL,
          questionText TEXT NOT NULL,
          type TEXT NOT NULL CHECK(type IN ('mcq', 'coding', 'descriptive')),
          marks INTEGER DEFAULT 1,
          options TEXT,
          correctAnswer TEXT,
          explanation TEXT,
          order_index INTEGER,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(examId) REFERENCES exams(id)
        )
      `);

      // Student Exams (Attempts)
      database.run(`
        CREATE TABLE IF NOT EXISTS student_exams (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          examId INTEGER NOT NULL,
          studentId INTEGER NOT NULL,
          status TEXT DEFAULT 'not_started' CHECK(status IN ('not_started', 'in_progress', 'submitted', 'graded')),
          startTime DATETIME,
          submittedTime DATETIME,
          totalScore INTEGER DEFAULT 0,
          cheatingScore INTEGER DEFAULT 0,
          proctorNotes TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(examId) REFERENCES exams(id),
          FOREIGN KEY(studentId) REFERENCES users(id)
        )
      `);

      // Student Answers
      database.run(`
        CREATE TABLE IF NOT EXISTS student_answers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          studentExamId INTEGER NOT NULL,
          questionId INTEGER NOT NULL,
          answer TEXT,
          marksObtained INTEGER DEFAULT 0,
          isCorrect BOOLEAN,
          timeSpent INTEGER,
          submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(studentExamId) REFERENCES student_exams(id),
          FOREIGN KEY(questionId) REFERENCES questions(id)
        )
      `);

      // Cheating Report
      database.run(`
        CREATE TABLE IF NOT EXISTS cheating_reports (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          studentExamId INTEGER NOT NULL,
          violationType TEXT CHECK(violationType IN ('face_not_detected', 'multiple_faces', 'tab_switch', 'speech_detected', 'suspicious_movement')),
          severity TEXT CHECK(severity IN ('warning', 'critical')),
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          duration INTEGER,
          screenshot_path TEXT,
          FOREIGN KEY(studentExamId) REFERENCES student_exams(id)
        )
      `);

      // Exam Assignments
      database.run(`
        CREATE TABLE IF NOT EXISTS exam_assignments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          examId INTEGER NOT NULL,
          className TEXT NOT NULL,
          assignedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(examId) REFERENCES exams(id)
        )
      `, (err) => {
        if (err) {
          console.error('  Error creating tables:', err);
          reject(err);
        } else {
          console.log('  Database tables initialized');
          resolve();
        }
      });
    });
  });
}

export function runQuery(sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    getDatabase().all(sql, params, (err, rows) => {
      if (err) {
        console.error('  Query error:', sql, err);
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
}

export function runUpdate(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    getDatabase().run(sql, params, function(err) {
      if (err) {
        console.error('  Update error:', sql, err);
        reject(err);
      } else {
        resolve({ lastID: this.lastID, changes: this.changes });
      }
    });
  });
}
