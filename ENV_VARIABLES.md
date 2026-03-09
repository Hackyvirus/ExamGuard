# Environment Variables Guide

## SQLite Setup (Default)

No environment variables needed! SQLite works out of the box.

## XAMPP MySQL Setup

Create a `.env.local` file in your project root with:

\`\`\`env
# MySQL Connection (XAMPP)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=exam_platform

# JWT Secret (Change this to something secure!)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Optional: Server Port
PORT=3000

# Optional: Node Environment
NODE_ENV=development
\`\`\`

## Docker Setup

\`\`\`env
# MySQL Connection (Docker)
DB_HOST=mysql
DB_USER=root
DB_PASSWORD=root
DB_NAME=exam_platform

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Node Environment
NODE_ENV=development
\`\`\`

## Production Setup (Cloud Database)

### AWS RDS MySQL
\`\`\`env
DB_HOST=mydb.cxxxxxxxxxxxxx.us-east-1.rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=your_strong_password
DB_NAME=exam_platform

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=production
\`\`\`

### Google Cloud SQL
\`\`\`env
DB_HOST=your-instance.c.your-project.cloudsql.goog
DB_USER=admin
DB_PASSWORD=your_strong_password
DB_NAME=exam_platform

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=production
\`\`\`

### Supabase (PostgreSQL)
\`\`\`env
DATABASE_URL=postgresql://user:password@db.supabase.co:5432/postgres

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=production
\`\`\`

## Important Security Notes

1. **Never commit `.env.local` to version control**
   - Add `.env.local` to your `.gitignore` file

2. **Change JWT_SECRET in production**
   - Use a strong random string
   - Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

3. **Use strong database passwords**
   - XAMPP default (no password) is only for local development
   - Production must use strong passwords

4. **Keep credentials secure**
   - Don't share `.env.local` files
   - Use Vercel Secrets for production deployments
