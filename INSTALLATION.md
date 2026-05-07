# 📥 Installation Guide

Complete step-by-step installation guide for setting up the Parapharmacy E-commerce System.

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js** v16 or higher → [Download](https://nodejs.org/)
- **MySQL** v8 or higher → [Download](https://dev.mysql.com/downloads/)
- **Git** (optional) → [Download](https://git-scm.com/)
- A code editor (VS Code recommended)

Verify installations:
```bash
node --version    # Should print v16.x or higher
npm --version     # Should print 8.x or higher
mysql --version   # Should print 8.x or higher
```

---

## 🗄️ Step 1: Database Setup

### Option A: Using MySQL CLI

1. Login to MySQL:
   ```bash
   mysql -u root -p
   ```

2. Create the database and tables by running the schema file:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. Verify the database was created:
   ```sql
   USE parapharmacy_db;
   SHOW TABLES;
   ```
   You should see 13 tables.

### Option B: Using MySQL Workbench / phpMyAdmin

1. Open MySQL Workbench or phpMyAdmin
2. Create a new database query
3. Open `database/schema.sql` and copy its contents
4. Paste into the query editor and execute

### Option C: Using the Init Script (Recommended)

After Backend Setup (Step 2), run:
```bash
cd backend
npm run init-db
```

This script will:
- Create the database
- Create all tables
- Insert seed data
- Hash demo user passwords correctly

---

## ⚙️ Step 2: Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

   This installs:
   - express, cors, helmet
   - mysql2, bcrypt, jsonwebtoken
   - multer, express-validator, express-rate-limit
   - nodemailer, dotenv

3. **Create your environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file** with your actual values:
   ```env
   PORT=5000
   NODE_ENV=development

   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_PASSWORD
   DB_NAME=parapharmacy_db

   JWT_SECRET=change_this_to_a_long_random_string_min_32_chars
   JWT_EXPIRES_IN=7d

   FRONTEND_URL=http://localhost:3000
   ```

   **Important:** Generate a strong JWT_SECRET. You can use:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

5. **Initialize the database** (if you skipped Option C above):
   ```bash
   npm run init-db
   ```

6. **Start the backend server:**
   ```bash
   # Production mode
   npm start

   # Development mode (auto-reload on changes)
   npm run dev
   ```

   You should see:
   ```
   ==========================================
   🏥 Parapharmacy API Server
   ==========================================
   ✅ Server running on port 5000
   🌍 Environment: development
   🔗 API URL: http://localhost:5000/api
   ==========================================
   ✅ Database connected successfully
   ```

7. **Test the API:**
   Open `http://localhost:5000/api/health` in your browser. You should see:
   ```json
   {
     "success": true,
     "message": "Parapharmacy API is running",
     "timestamp": "...",
     "version": "1.0.0"
   }
   ```

---

## 🎨 Step 3: Frontend Setup

The frontend uses pure HTML/CSS/JavaScript — **no build step required!**

### Option A: Using `http-server` (Recommended)

1. Install http-server globally (one-time):
   ```bash
   npm install -g http-server
   ```

2. Navigate to frontend folder and serve:
   ```bash
   cd frontend
   http-server -p 3000 -c-1
   ```
   The `-c-1` flag disables caching during development.

3. Open `http://localhost:3000` in your browser.

### Option B: Python's built-in HTTP server

```bash
cd frontend
# Python 3
python3 -m http.server 3000

# Python 2 (if needed)
python -m SimpleHTTPServer 3000
```

### Option C: VS Code Live Server

1. Install the **Live Server** extension by Ritwick Dey
2. Right-click `frontend/index.html`
3. Select "Open with Live Server"

### Option D: Any other static file server

Apache, Nginx, or any HTTP server can serve the `frontend/` folder.

---

## ✅ Step 4: Verify Installation

### 1. Test Authentication
1. Visit `http://localhost:3000/pages/login.html`
2. Login with: `admin@parapharmacy.com` / `Password123!`
3. You should be redirected to `/pages/admin/dashboard.html`

### 2. Test Browsing
1. Visit `http://localhost:3000`
2. You should see featured products and categories load
3. Click any product to view details

### 3. Test the Cart
1. Add a product to cart
2. Click the cart icon
3. Verify the item appears

### 4. Test the API directly
```bash
curl http://localhost:5000/api/products | head -100
```

---

## 🐛 Troubleshooting

### "Cannot connect to database"
- Verify MySQL is running: `sudo service mysql status` (Linux) or check Services on Windows
- Check `.env` credentials match your MySQL setup
- Make sure database `parapharmacy_db` exists

### "Port 5000 already in use"
- Change `PORT=5000` to `PORT=5001` in `.env`
- Update API URL in `frontend/js/api.js`:
  ```js
  const API_URL = 'http://localhost:5001/api';
  ```

### "CORS error in browser console"
- Verify `FRONTEND_URL` in `.env` matches the URL you're using
- Ensure backend is running before opening frontend

### "Login fails with 'Invalid credentials'"
- The password hashes in seed data may not work directly
- Run `npm run init-db` to set them correctly
- Or manually update via MySQL:
  ```sql
  UPDATE users SET password = '$2b$10$...' WHERE email = 'admin@parapharmacy.com';
  ```
  (Use bcrypt to generate a hash for "Password123!")

### "Images not loading"
- Make sure `backend/uploads/` directory exists
- Check that the backend is serving static files correctly
- For sample products without images, the placeholder icon should display

### "Stock or admin pages show 'Access Denied'"
- Make sure you're logged in with correct role
- Admin pages require admin role
- Manager pages require admin OR manager role

---

## 🔧 Development Tips

### Running Backend with Auto-Reload
```bash
npm run dev
```
This uses `nodemon` to restart the server on file changes.

### Backend Logs
- All requests are logged in development mode
- Errors print to stderr with stack traces

### Frontend Hot Reload
Use VS Code Live Server or `http-server -c-1` for cache-disabled development.

### Database Reset
To reset and reseed the database:
```bash
npm run init-db
```

### Resetting File Uploads
```bash
rm -rf backend/uploads/*
```

---

## 🚢 Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name parapharma-api
   pm2 save
   pm2 startup
   ```

3. Use a reverse proxy (Nginx) for HTTPS

### Frontend
1. Build with a CDN-friendly setup
2. Update `API_URL` in `frontend/js/api.js` to production URL
3. Serve via Nginx, Apache, or a CDN like Cloudflare

### Database
1. Use a managed MySQL service (AWS RDS, DigitalOcean, etc.)
2. Enable automated backups
3. Restrict network access to backend server only

### Security Checklist
- ✅ Change `JWT_SECRET` to a long random string
- ✅ Use HTTPS only (set up SSL certificates)
- ✅ Update `FRONTEND_URL` in CORS config
- ✅ Use a dedicated MySQL user with limited privileges
- ✅ Set up rate limiting at reverse proxy level
- ✅ Enable MySQL slow query log
- ✅ Regularly backup the database
- ✅ Use environment variables for all secrets

---

## 📚 Next Steps

After successful installation:

1. Read [API.md](./API.md) for API documentation
2. Customize the design in `frontend/css/main.css`
3. Add your own products via the admin interface
4. Configure email settings in `.env` for password reset
5. Deploy to production!

---

**Need help?** Check the troubleshooting section or review the README.
