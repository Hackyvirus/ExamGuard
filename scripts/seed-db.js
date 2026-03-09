const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcryptjs = require('bcryptjs');

const dbPath = path.join(__dirname, '../data/exam.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

// Function to hash password
function hashPassword(password) {
  return bcryptjs.hashSync(password, 10);
}

db.serialize(() => {
  // Check if users already exist
  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (err) {
      console.error('Error checking users:', err);
      db.close();
      process.exit(1);
    }

    // Only seed if no users exist
    if (row.count === 0) {
      const hashedPassword = hashPassword('password');

      // Insert demo users
      db.run(
        `INSERT INTO users (email, password, fullName, role, className, isActive)
         VALUES (?, ?, ?, ?, ?, 1)`,
        ['admin@exam.com', hashedPassword, 'Admin User', 'admin', null],
        (err) => {
          if (err) console.error('Error inserting admin:', err);
          else console.log('Admin user created');
        }
      );

      db.run(
        `INSERT INTO users (email, password, fullName, role, className, isActive)
         VALUES (?, ?, ?, ?, ?, 1)`,
        ['teacher@exam.com', hashedPassword, 'John Teacher', 'teacher', 'Class 12A'],
        (err) => {
          if (err) console.error('Error inserting teacher:', err);
          else console.log('Teacher user created');
        }
      );

      db.run(
        `INSERT INTO users (email, password, fullName, role, className, isActive)
         VALUES (?, ?, ?, ?, ?, 1)`,
        ['student@exam.com', hashedPassword, 'Alice Student', 'student', 'Class 12A'],
        (err) => {
          if (err) console.error('Error inserting student:', err);
          else console.log('Student user created');
        }
      );

      // Insert sample exam
      db.run(
        `INSERT INTO exams (title, description, createdBy, duration, totalMarks, passingMarks, status, startTime, endTime)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now', '+2 hours'))`,
        ['Mathematics Final Exam', 'Final examination for Mathematics', 2, 120, 100, 40, 'published'],
        function(err) {
          if (err) console.error('Error inserting exam:', err);
          else {
            console.log('Sample exam created');
            const examId = this.lastID;

            // Insert sample questions
            db.run(
              `INSERT INTO questions (examId, questionText, type, marks, options, correctAnswer, order_index)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                examId,
                'What is 2 + 2?',
                'mcq',
                1,
                JSON.stringify(['3', '4', '5', '6']),
                '1',
                1
              ]
            );

            db.run(
              `INSERT INTO questions (examId, questionText, type, marks, order_index)
               VALUES (?, ?, ?, ?, ?)`,
              [examId, 'Explain the concept of derivatives', 'descriptive', 10, 2]
            );

            console.log('Sample questions created');
          }
        }
      );
    } else {
      console.log('Database already seeded. Skipping...');
    }
  });

  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
      process.exit(1);
    }
    console.log('Database seeding completed');
    process.exit(0);
  });
});
