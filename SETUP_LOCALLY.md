# Local Setup Guide - Online Examination Platform

## Option 1: SQLite (Easiest - Recommended for Development)

SQLite is a file-based database that requires **no external server installation**. This is perfect for local development and testing.

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Step-by-Step Setup

1. **Clone or Extract the Project**
   \`\`\`bash
   cd exam-platform
   \`\`\`

2. **Install Dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Initialize Database**
   \`\`\`bash
   npm run init-db
   \`\`\`
   This will:
   - Create a `data/` folder in your project
   - Create `exam.db` SQLite database file
   - Create all necessary tables
   - Seed demo users

4. **Start Development Server**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Access the Application**
   - Open `http://localhost:3000` in your browser

### Demo Login Credentials (SQLite)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@exam.com | password |
| Teacher | teacher@exam.com | password |
| Student | student@exam.com | password |

### Database Location
- **File Path**: `project-root/data/exam.db`
- The database is stored as a single file on your computer
- You can backup by copying the `data/exam.db` file

### Pros of SQLite
✓ No server setup required
✓ Entire database in one file
✓ Great for development/testing
✓ Zero configuration
✓ Perfect for small to medium projects

### Cons of SQLite
✗ Limited concurrent users (< 100)
✗ Not ideal for large-scale production
✗ No remote access

---

## Option 2: XAMPP with MySQL (Local Server Database)

If you want to use a proper database server locally, XAMPP includes Apache, MySQL, and PHP.

### Prerequisites
- XAMPP installed ([Download from apachefriends.org](https://www.apachefriends.org/))
- Node.js 18+ installed

### Step-by-Step Setup

1. **Start XAMPP Services**
   - Open XAMPP Control Panel
   - Click "Start" for:
     - Apache (optional, only if needed)
     - MySQL
   - You should see "Running" next to MySQL

2. **Create Database in MySQL**
   - Open phpMyAdmin: `http://localhost/phpmyadmin`
   - Click "New" on the left sidebar
   - Database name: `exam_platform`
   - Collation: `utf8mb4_unicode_ci`
   - Click "Create"

3. **Install Dependencies**
   \`\`\`bash
   npm install mysql2
   \`\`\`

4. **Configure Environment Variables**
   Create a `.env.local` file in your project root:
   \`\`\`
   DATABASE_URL=mysql://root:@localhost:3306/exam_platform
   JWT_SECRET=your_super_secret_key_here_change_this
   \`\`\`

5. **Update Database Configuration**
   - Replace `lib/db.ts` with the MySQL version (see below)
   - Replace `scripts/init-db.js` with the MySQL version (see below)

6. **Initialize Database**
   \`\`\`bash
   npm run init-db
   \`\`\`

7. **Seed Demo Data**
   \`\`\`bash
   npm run seed-db
   \`\`\`

8. **Start Development Server**
   \`\`\`bash
   npm run dev
   \`\`\`

9. **Access the Application**
   - Open `http://localhost:3000` in your browser

### Demo Login Credentials (MySQL)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@exam.com | password |
| Teacher | teacher@exam.com | password |
| Student | student@exam.com | password |

### Accessing MySQL Database

**Option A: Using phpMyAdmin**
- URL: `http://localhost/phpmyadmin`
- Username: `root`
- Password: (leave blank)
- Database: `exam_platform`

**Option B: Using MySQL Command Line**
\`\`\`bash
mysql -u root -p
# Press Enter (no password)
USE exam_platform;
SHOW TABLES;
\`\`\`

### Pros of MySQL with XAMPP
✓ Proper database server
✓ Good for learning database management
✓ Supports more concurrent users
✓ Familiar for production databases
✓ Can manage multiple databases

### Cons of MySQL with XAMPP
✗ Requires XAMPP installation
✗ More resources (RAM, CPU)
✗ Need to start/stop services manually
✗ Not ideal for quick development

---

## Option 3: Docker (Advanced - Best for Team Development)

If you want consistency across team members, use Docker with MySQL.

### Prerequisites
- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop))
- Node.js 18+ installed

### Step-by-Step Setup

1. **Create Docker Compose File** - `docker-compose.yml`
   \`\`\`yaml
   version: '3.8'
   services:
     mysql:
       image: mysql:8.0
       environment:
         MYSQL_ROOT_PASSWORD: root
         MYSQL_DATABASE: exam_platform
       ports:
         - "3306:3306"
       volumes:
         - mysql_data:/var/lib/mysql

   volumes:
     mysql_data:
   \`\`\`

2. **Start Docker Services**
   \`\`\`bash
   docker-compose up -d
   \`\`\`

3. **Install Dependencies**
   \`\`\`bash
   npm install mysql2
   \`\`\`

4. **Create `.env.local`**
   \`\`\`
   DATABASE_URL=mysql://root:root@localhost:3306/exam_platform
   JWT_SECRET=your_super_secret_key_here_change_this
   \`\`\`

5. **Initialize Database**
   \`\`\`bash
   npm run init-db
   npm run seed-db
   \`\`\`

6. **Start Application**
   \`\`\`bash
   npm run dev
   \`\`\`

7. **Stop Services**
   \`\`\`bash
   docker-compose down
   \`\`\`

---

## Troubleshooting

### SQLite Issues

**Q: Database file not created**
- A: Check if `data/` folder exists. If not, run: `mkdir data` then `npm run init-db`

**Q: Error "SQLITE_CANTOPEN"**
- A: Ensure write permissions in project directory

**Q: "Cannot find module 'sqlite3'"**
- A: Run `npm install` again or `npm install sqlite3 --save`

### XAMPP/MySQL Issues

**Q: MySQL not starting in XAMPP**
- A: 
  1. Check port 3306 isn't used by another service
  2. Restart XAMPP
  3. Check MySQL error logs in XAMPP folder

**Q: Error "Access Denied for user 'root'@'localhost'"**
- A: MySQL password is incorrect. Default is no password (leave blank) or "root"

**Q: "Cannot find module 'mysql2'"**
- A: Run `npm install mysql2`

**Q: "Connection refused at 127.0.0.1:3306"**
- A: 
  1. Make sure MySQL is running in XAMPP Control Panel
  2. Verify DATABASE_URL in `.env.local` is correct

### General Issues

**Q: Login fails with correct credentials**
- A:
  1. Check database is initialized: `npm run init-db`
  2. Verify seed data was added: `npm run seed-db`
  3. Check browser console for errors (F12)
  4. Check server logs in terminal

**Q: "JWT_SECRET is not set"**
- A: Add `JWT_SECRET` to `.env.local` file or environment variables

**Q: Port 3000 already in use**
- A: 
  \`\`\`bash
  npm run dev -- -p 3001
  \`\`\`
  Or kill process using port 3000

---

## Comparison Table

| Feature | SQLite | XAMPP MySQL | Docker |
|---------|--------|------------|--------|
| **Setup Time** | 5 min | 15 min | 10 min |
| **Configuration** | None | Medium | Medium |
| **Performance** | Good | Excellent | Excellent |
| **Users** | < 100 | 500+ | Unlimited |
| **Backup** | Copy file | Export dump | Volume backup |
| **Best For** | Development | Testing/Learning | Production/Team |

---

## Production Deployment

When deploying to production, consider:
- **Cloud Databases**: AWS RDS, Google Cloud SQL, DigitalOcean Managed MySQL
- **Database Service**: Supabase, PlanetScale, Neon
- **Environment Setup**: Use managed services instead of local databases

For detailed production setup, see `README.md`.
\`\`\`

Now let me create a MySQL version of the database configuration file:
