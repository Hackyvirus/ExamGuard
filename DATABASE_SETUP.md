# Database Setup Guide - Choose Your Option

## Option 1: SQLite (Simplest - Default)
**Best for:** Quick local development, learning, prototyping

**Steps:**
1. Already configured! Just run:
   \`\`\`bash
   npm run init-db
   npm run dev
   \`\`\`
2. Database file: `data/exam.db` (created automatically)
3. No additional software needed

**Pros:** Zero configuration, fast, file-based
**Cons:** Not ideal for production or multiple users

---

## Option 2: XAMPP with MySQL (Recommended if you know MySQL)
**Best for:** Learning databases, similar to production setup

**Steps:**

### A. Install XAMPP
1. Download from [apachefriends.org](https://www.apachefriends.org)
2. Run installer
3. Start XAMPP Control Panel
4. Click "Start" for Apache and MySQL

### B. Create Database
1. Open `http://localhost/phpmyadmin`
2. Click "New" in left sidebar
3. Create database: `exam_db`
4. Click "Create"

### C. Update Your Project
1. Backup current `lib/db.ts`
2. Copy code from `lib/db-mysql.ts` to `lib/db.ts`
3. Create `.env.local` file in project root:
   \`\`\`
   DATABASE_URL=mysql://root:@localhost:3306/exam_db
   \`\`\`
4. Run:
   \`\`\`bash
   npm install mysql2
   npm run init-db
   npm run dev
   \`\`\`

**Default XAMPP Credentials:**
- Username: `root`
- Password: (empty/blank)
- Host: `localhost`
- Port: `3306`

**Pros:** Learn real database, similar to production
**Cons:** Requires XAMPP running, more setup

---

## Option 3: Docker (For Advanced Users)
**Best for:** Teams, consistent environments, production-like setup

**Steps:**
1. Install Docker Desktop
2. Create `docker-compose.yml` in project root:
   \`\`\`yaml
   version: '3.8'
   services:
     mysql:
       image: mysql:8
       environment:
         MYSQL_ROOT_PASSWORD: root
         MYSQL_DATABASE: exam_db
       ports:
         - "3306:3306"
   \`\`\`
3. Run:
   \`\`\`bash
   docker-compose up -d
   npm install mysql2
   \`\`\`
4. Update `.env.local`:
   \`\`\`
   DATABASE_URL=mysql://root:root@localhost:3306/exam_db
   \`\`\`

---

## Login Credentials (All Options)

After running `npm run init-db`, use these to login:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@exam.com | password |
| Teacher | teacher@exam.com | password |
| Student | student@exam.com | password |

---

## Troubleshooting

### "Database not found" error
- Run: `npm run init-db` again

### "Cannot connect to MySQL"
- Check XAMPP MySQL is running (green light)
- Verify `.env.local` has correct credentials

### "Port 3000 already in use"
- Run: `npm run dev -- -p 3001` (uses port 3001 instead)

### Can't find database file
- Check `data/exam.db` exists
- Run: `npm run init-db` to recreate

---

## Switching Between Databases

If you want to switch from SQLite to MySQL:
1. Back up `lib/db.ts`
2. Copy `lib/db-mysql.ts` → `lib/db.ts`
3. Create `.env.local` with MySQL credentials
4. Run: `npm run init-db`

To switch back to SQLite:
1. Restore original `lib/db.ts`
2. Delete `.env.local`
3. Run: `npm run init-db`

---

## Which Option Should I Choose?

**Choose SQLite if:** You're just learning, want zero setup, or don't have XAMPP
**Choose XAMPP if:** You want to learn MySQL and have 10 minutes
**Choose Docker if:** You're comfortable with Docker and want production-like setup
