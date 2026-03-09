const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcryptjs = require('bcryptjs');

const dbDir = path.join(__dirname, '../data');
const dbPath = path.join(dbDir, 'exam.db');

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

function hashPassword(password) {
  return bcryptjs.hashSync(password, 10);
}

const hashedPassword = hashPassword('password');

db.serialize(() => {
  db.run(`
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

  db.run(`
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

  db.run(`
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

  db.run(`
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

  db.run(`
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

  db.run(`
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

  db.run(`
    CREATE TABLE IF NOT EXISTS exam_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      examId INTEGER NOT NULL,
      className TEXT NOT NULL,
      assignedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(examId) REFERENCES exams(id)
    )
  `);

  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (err) {
      console.error('Error checking users:', err);
    } else if (row && row.count === 0) {
      console.log('Seeding demo users...');

      db.run(
        `INSERT INTO users (email, password, fullName, role, isActive)
         VALUES (?, ?, ?, ?, 1)`,
        ['admin@exam.com', hashedPassword, 'Admin User', 'admin'],
        (err) => {
          if (err) console.error('Error inserting admin:', err);
          else console.log('Admin user created: admin@exam.com');
        }
      );

      db.run(
        `INSERT INTO users (email, password, fullName, role, className, isActive)
         VALUES (?, ?, ?, ?, ?, 1)`,
        ['teacher@exam.com', hashedPassword, 'John Teacher', 'teacher', 'Class 12A'],
        (err) => {
          if (err) console.error('Error inserting teacher:', err);
          else console.log('Teacher user created: teacher@exam.com');
        }
      );

      db.run(
        `INSERT INTO users (email, password, fullName, role, className, isActive)
         VALUES (?, ?, ?, ?, ?, 1)`,
        ['student@exam.com', hashedPassword, 'Alice Student', 'student', 'Class 12A'],
        (err) => {
          if (err) console.error('Error inserting student:', err);
          else console.log('Student user created: student@exam.com');
        }
      );

      setTimeout(() => {
        db.get('SELECT id FROM users WHERE email = ?', ['teacher@exam.com'], (err, teacher) => {
          if (err || !teacher) {
            console.error('Error getting teacher:', err);
            return;
          }

          db.run(
            `INSERT INTO exams (title, description, createdBy, duration, totalMarks, passingMarks, status, startTime, endTime)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              'Mathematics Mid-Term',
              'Comprehensive mathematics exam covering algebra, geometry, and calculus',
              teacher.id,
              60,
              100,
              40,
              'published',
              new Date().toISOString(),
              new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            ],
            function (err) {
              if (err) {
                console.error('Error inserting exam 1:', err);
              } else {
                const examId1 = this.lastID;
                console.log('Sample exam 1 created: Mathematics Mid-Term (ID: ' + examId1 + ')');

                db.run(
                  `INSERT INTO questions (examId, questionText, type, marks, options, correctAnswer, order_index)
                   VALUES (?, ?, ?, ?, ?, ?, ?)`,
                  [
                    examId1,
                    'What is the capital of France?',
                    'mcq',
                    1,
                    JSON.stringify(['London', 'Paris', 'Berlin', 'Madrid']),
                    'Paris',
                    1,
                  ]
                );

                db.run(
                  `INSERT INTO questions (examId, questionText, type, marks, order_index)
                   VALUES (?, ?, ?, ?, ?)`,
                  [
                    examId1,
                    'Write a JavaScript function to reverse a string in-place',
                    'coding',
                    5,
                    2,
                  ]
                );

                db.run(
                  `INSERT INTO questions (examId, questionText, type, marks, order_index)
                   VALUES (?, ?, ?, ?, ?)`,
                  [
                    examId1,
                    'Explain the concept of photosynthesis with chemical equations',
                    'descriptive',
                    3,
                    3,
                  ]
                );
              }
            }
          );

          db.run(
            `INSERT INTO exams (title, description, createdBy, duration, totalMarks, passingMarks, status, startTime, endTime)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              'Physics Final Exam',
              'Final examination covering mechanics, thermodynamics, and electromagnetism',
              teacher.id,
              90,
              150,
              60,
              'published',
              new Date().toISOString(),
              new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
            ],
            function (err) {
              if (err) {
                console.error('Error inserting exam 2:', err);
              } else {
                const examId2 = this.lastID;
                console.log('Sample exam 2 created: Physics Final Exam (ID: ' + examId2 + ')');

                db.run(
                  `INSERT INTO questions (examId, questionText, type, marks, options, correctAnswer, order_index)
                   VALUES (?, ?, ?, ?, ?, ?, ?)`,
                  [
                    examId2,
                    'What is the SI unit of force?',
                    'mcq',
                    1,
                    JSON.stringify(['Dyne', 'Newton', 'Watt', 'Joule']),
                    'Newton',
                    1,
                  ]
                );
              }
            }
          );
        });
      }, 500);
    } else if (row && row.count > 0) {
      console.log('Users already exist. Skipping seeding.');
    }
  });
});

setTimeout(() => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
      process.exit(1);
    }
    console.log('Database initialization completed successfully!');
    console.log('Demo Login Credentials:');
    console.log('  Admin: admin@exam.com / password');
    console.log('  Teacher: teacher@exam.com / password');
    console.log('  Student: student@exam.com / password');
    process.exit(0);
  });
}, 1000);
