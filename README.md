# ExamGuard - AI-Powered Online Examination & Proctoring Platform

A comprehensive full-stack examination platform built with Next.js, TypeScript, and SQLite featuring AI-powered proctoring, role-based access, and advanced analytics.

## Features

### 1. Authentication & Roles
- Role-based sign-in (Admin, Teacher, Student)
- JWT-based authentication with secure cookies
- Session management and user activity tracking
- Prevention of multiple concurrent logins

### 2. Admin Panel
- Create and manage exams with various question types
- Manage users and assign exams to classes
- Real-time analytics and performance tracking
- Comprehensive reporting and export functionality

### 3. Teacher Panel
- Upload and manage questions
- View and evaluate student answer sheets
- Access cheating detection reports
- Provide detailed feedback to students
- Track class performance metrics

### 4. Student Exam Portal
- Clean, distraction-free exam interface
- Timer with warning alerts
- Multiple question types (MCQ, Coding, Descriptive)
- Question navigator for easy navigation
- Full-screen enforcement

### 5. AI Proctoring System

#### Webcam Monitoring
- Real-time face detection using ML-ready architecture
- Detects if student leaves frame
- Identifies multiple faces in view
- Monitors for repeated looking away
- Flags suspicious device usage

#### Audio Monitoring
- Speech and conversation detection
- Ambient noise analysis
- Multiple voice detection
- Automatic flagging of unauthorized assistance

#### Tab/Window Monitoring
- Detects tab switching
- Tracks window blur events
- Progressive penalties (warning → timer → auto-submit)
- Detailed violation logging

### 6. Analytics & Reporting
- Real-time exam performance metrics
- Score distribution analysis
- Proctoring violation statistics
- Detailed student performance tracking
- Exportable reports for administrators

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, TypeScript
- **Database**: SQLite (local)
- **Authentication**: JWT with bcryptjs hashing
- **Security**: HTTP-only cookies, CORS protection, content validation

## Database Schema

### Tables
- `users` - User accounts with roles
- `exams` - Exam configurations
- `questions` - Question bank
- `student_exams` - Exam attempts
- `student_answers` - Individual answers
- `cheating_reports` - Proctoring violations
- `exam_assignments` - Class assignments

## Quick Start

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Initialize Database with Demo Users
\`\`\`bash
npm run init-db
\`\`\`

This creates:
- SQLite database in `data/exam.db`
- All required tables
- Demo users and sample exam

### 3. Start Development Server
\`\`\`bash
npm run dev
\`\`\`

Open http://localhost:3000 and login with demo credentials below.

## Demo Credentials

Click the role button on the login page to auto-fill credentials:

- **Admin**: admin@exam.com / password
- **Teacher**: teacher@exam.com / password
- **Student**: student@exam.com / password

All demo accounts use password: `password`

## Environment Variables

The app uses JWT_SECRET which is provided by the platform. No additional setup needed.

For local testing, the default value is used automatically.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Proctoring
- `POST /api/proctoring/report` - Log violation

### Analytics
- `GET /api/analytics/exam` - Get exam analytics

## Security Features

- Updated to reflect bcryptjs usage
- Content protection (disable copy-paste, right-click, inspect)
- Full-screen enforcement
- Tab switching detection
- Webcam and audio monitoring
- JWT token expiration
- SQL injection prevention
- CORS headers

## Project Structure

\`\`\`
├── app/
│   ├── api/auth/          # Authentication endpoints
│   ├── api/proctoring/    # Proctoring endpoints
│   ├── api/analytics/     # Analytics endpoints
│   ├── dashboard/         # Role-based dashboards
│   ├── exam/[id]/         # Exam interface
│   ├── register/          # Registration page
│   └── page.tsx           # Login page
├── components/
│   ├── auth/              # Login & register forms
│   ├── admin/             # Admin dashboard
│   ├── teacher/           # Teacher dashboard
│   ├── student/           # Student dashboard
│   ├── exam/              # Exam components
│   ├── proctoring/        # Proctoring system
│   ├── analytics/         # Analytics components
│   └── ui/                # Reusable UI components
├── lib/
│   ├── auth.ts            # JWT & password utilities
│   ├── db.ts              # Database helpers
│   ├── session.ts         # Session management
│   └── utils.ts           # Common utilities
├── scripts/
│   ├── init-db.js         # Database initialization
│   └── seed-db.js         # Demo data seeding
└── data/
    └── exam.db            # SQLite database
\`\`\`

## Troubleshooting

### Login Issues
1. Ensure database is initialized: `npm run init-db`
2. Check browser console for error messages (press F12)
3. Clear localStorage: Open DevTools → Application → Storage → Clear All
4. Try demo credentials: admin@exam.com / password

### Database Issues
1. Delete database: `rm data/exam.db`
2. Re-initialize: `npm run init-db`
3. Restart dev server: `npm run dev`

### Build Issues
1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. Restart dev server

## Future Enhancements

- Integration with TensorFlow.js for advanced face recognition
- Mobile app support
- Video recording and playback
- Advanced ML models for proctoring
- Multi-language support
- API rate limiting and caching

## License

MIT
