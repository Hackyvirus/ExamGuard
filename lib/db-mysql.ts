// This is the MySQL version of lib/db.ts
// To use this, rename lib/db.ts to lib/db-sqlite.ts and rename this file to lib/db.ts
// Also update scripts/init-db.js to the MySQL version

import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'exam_platform',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function getConnection() {
  return pool.getConnection();
}

export async function initializeDatabase(): Promise<void> {
  const connection = await pool.getConnection();

  try {
    // Users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        fullName VARCHAR(255) NOT NULL,
        role ENUM('admin', 'teacher', 'student') NOT NULL,
        className VARCHAR(255),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        isActive BOOLEAN DEFAULT TRUE,
        lastLogin TIMESTAMP NULL,
        INDEX idx_email (email),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Exams table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS exams (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        createdBy INT NOT NULL,
        duration INT NOT NULL,
        totalMarks INT NOT NULL,
        passingMarks INT NOT NULL,
        negativeMarking DECIMAL(5, 2) DEFAULT 0,
        allowedAttempts INT DEFAULT 1,
        instructions TEXT,
        status ENUM('draft', 'published', 'closed') DEFAULT 'draft',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        startTime TIMESTAMP NULL,
        endTime TIMESTAMP NULL,
        FOREIGN KEY (createdBy) REFERENCES users(id),
        INDEX idx_status (status),
        INDEX idx_createdBy (createdBy)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Questions table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        examId INT NOT NULL,
        questionText TEXT NOT NULL,
        type ENUM('mcq', 'coding', 'descriptive') NOT NULL,
        marks INT DEFAULT 1,
        options JSON,
        correctAnswer TEXT,
        explanation TEXT,
        order_index INT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (examId) REFERENCES exams(id),
        INDEX idx_examId (examId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Student Exams table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS student_exams (
        id INT AUTO_INCREMENT PRIMARY KEY,
        examId INT NOT NULL,
        studentId INT NOT NULL,
        status ENUM('not_started', 'in_progress', 'submitted', 'graded') DEFAULT 'not_started',
        startTime TIMESTAMP NULL,
        submittedTime TIMESTAMP NULL,
        totalScore INT DEFAULT 0,
        cheatingScore INT DEFAULT 0,
        proctorNotes TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (examId) REFERENCES exams(id),
        FOREIGN KEY (studentId) REFERENCES users(id),
        INDEX idx_studentId (studentId),
        INDEX idx_examId (examId),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Student Answers table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS student_answers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentExamId INT NOT NULL,
        questionId INT NOT NULL,
        answer TEXT,
        marksObtained INT DEFAULT 0,
        isCorrect BOOLEAN,
        timeSpent INT,
        submittedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (studentExamId) REFERENCES student_exams(id),
        FOREIGN KEY (questionId) REFERENCES questions(id),
        INDEX idx_studentExamId (studentExamId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Cheating Reports table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS cheating_reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentExamId INT NOT NULL,
        violationType ENUM('face_not_detected', 'multiple_faces', 'tab_switch', 'speech_detected', 'suspicious_movement'),
        severity ENUM('warning', 'critical'),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        duration INT,
        screenshot_path VARCHAR(500),
        FOREIGN KEY (studentExamId) REFERENCES student_exams(id),
        INDEX idx_studentExamId (studentExamId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Exam Assignments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS exam_assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        examId INT NOT NULL,
        className VARCHAR(255) NOT NULL,
        assignedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (examId) REFERENCES exams(id),
        INDEX idx_examId (examId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('  MySQL database tables initialized successfully');
  } catch (err) {
    console.error('  Error initializing database:', err);
    throw err;
  } finally {
    connection.release();
  }
}

export async function runQuery(sql: string, params: any[] = []): Promise<any[]> {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.execute(sql, params);
    return rows as any[];
  } catch (err) {
    console.error('  Query error:', sql, err);
    throw err;
  } finally {
    connection.release();
  }
}

export async function runUpdate(sql: string, params: any[] = []): Promise<any> {
  const connection = await pool.getConnection();
  try {
    const [result] = await connection.execute(sql, params);
    return result;
  } catch (err) {
    console.error('  Update error:', sql, err);
    throw err;
  } finally {
    connection.release();
  }
}
