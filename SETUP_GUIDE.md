# ExamGuard - AI Proctored Examination Platform

## Quick Start Guide

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation Steps

#### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

#### 2. Initialize Database with Demo Users
\`\`\`bash
npm run init-db
\`\`\`

This command will:
- Create SQLite database in `data/exam.db`
- Create all required tables
- Seed demo users and sample exam

#### 3. Start Development Server
\`\`\`bash
npm run dev
\`\`\`

The app will be available at `http://localhost:3000`

---

## Demo Credentials

### Admin Account
- **Email:** admin@exam.com
- **Password:** password

### Teacher Account
- **Email:** teacher@exam.com
- **Password:** password

### Student Account
- **Email:** student@exam.com
- **Password:** password

---

## Quick Login Tips

1. Click the role button (Admin/Teacher/Student) on login page to auto-fill demo credentials
2. All demo accounts use password: `password`
3. Demo credentials are hardcoded in the login form for easy testing

---

## Project Structure

\`\`\`
├── app/
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Login page
│   ├── register/            # Registration page
│   ├── dashboard/           # Main dashboard (role-based)
│   ├── exam/[id]/           # Exam taking interface
│   └── api/
│       ├── auth/            # Authentication endpoints
│       ├── proctoring/      # Proctoring endpoints
│       └── analytics/       # Analytics endpoints
├── components/
│   ├── auth/                # Login & Register forms
│   ├── admin/               # Admin dashboard components
│   ├── teacher/             # Teacher dashboard components
│   ├── student/             # Student dashboard components
│   ├── exam/                # Exam interface components
│   ├── proctoring/          # AI proctoring components
│   ├── analytics/           # Analytics components
│   └── ui/                  # Reusable UI components
├── lib/
│   ├── auth.ts              # Authentication utilities
│   ├── db.ts                # Database utilities
│   ├── session.ts           # Session management
│   └── utils.ts             # Common utilities
├── scripts/
│   ├── init-db.js           # Database initialization
│   └── seed-db.js           # Database seeding with demo data
└── data/
    └── exam.db              # SQLite database (created after init-db)
\`\`\`

---

## Features

### Authentication
- Role-based access control (Admin, Teacher, Student)
- JWT-based authentication with secure cookies
- Password hashing with bcryptjs

### Admin Dashboard
- Exam management (create, edit, delete)
- User management (create, manage students/teachers)
- Analytics and reporting
- Cheating detection monitoring

### Teacher Dashboard
- View assigned exams
- Create and manage questions
- Grade student exams
- View cheating reports

### Student Exam Portal
- Take exams with timer
- MCQ, Descriptive, and Coding question types
- Full-screen enforcement
- Content protection (disable copy/paste)

### AI Proctoring System
- Webcam monitoring (face detection)
- Audio monitoring (speech detection)
- Tab-switch detection
- Real-time violation alerts
- Comprehensive violation logging

### Analytics
- Exam performance metrics
- Student performance reports
- Proctoring violation tracking
- Cheating severity analysis

---

## Database

### Tables
- **users** - User accounts (Admin, Teacher, Student)
- **exams** - Exam details and settings
- **questions** - Exam questions (MCQ, Descriptive, Coding)
- **student_exams** - Student exam attempts
- **student_answers** - Student's answers to questions
- **cheating_reports** - Proctoring violation logs
- **exam_assignments** - Exam to class assignments

### Local Database
- Uses SQLite (no external database needed)
- Database file: `data/exam.db`
- Automatically created on first `npm run init-db`

---

## Troubleshooting

### Login Issues
1. Ensure database is initialized: `npm run init-db`
2. Check browser console for error messages
3. Verify demo credentials are correct
4. Clear localStorage and try again

### Database Issues
1. Delete `data/exam.db` and re-run: `npm run init-db`
2. Check file permissions in `data/` directory
3. Ensure Node.js has read/write access to project directory

### Build Issues
1. Clear `.next` directory: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. Restart dev server: `npm run dev`

---

## Development

### Environment Variables
- `JWT_SECRET` - Set in Vercel/environment (provided in platform)
- `NODE_ENV` - Automatically set by Next.js

### Console Debugging
- Debug logs use `console.log('  ...')` prefix
- Check browser console and terminal for debug output
- All API calls include debug logging

---

## Production Deployment

1. Change `JWT_SECRET` in environment variables
2. Run: `npm run build`
3. Deploy to Vercel or your hosting provider
4. Set up persistent database (consider PostgreSQL for production)

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review console error messages
3. Ensure all dependencies are installed correctly
4. Verify database is properly initialized

---

## License

This project is part of the v0 platform.
