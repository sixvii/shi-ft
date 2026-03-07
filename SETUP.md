# Shift App - Complete Setup Guide

This project is now using a **Node.js + Express + MongoDB backend** instead of Supabase. No more Supabase dependency!

## Prerequisites

1. **Node.js** (v18+) - [Download](https://nodejs.org/)
2. **MongoDB** (local or cloud) - [Setup Options](#mongodb-setup)

---

## Part 1: MongoDB Setup

### Option A: MongoDB Local (Recommended for Development)

**Using Docker (Easiest):**
```bash
docker run -d -p 27017:27017 --name shift-app-mongodb mongo:latest
```

**Or install locally:**
- [macOS](https://docs.mongodb.com/manual/tutorial/install-mongodb-on-os-x/): `brew tap mongodb/brew && brew install mongodb-community`
- [Windows/Linux](https://docs.mongodb.com/manual/installation/): Follow official docs

### Option B: MongoDB Atlas (Cloud)

1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Create a free cluster
3. Copy the connection string
4. In `backend/.env`: `MONGODB_URI=your_connection_string`

---

## Part 2: Backend Setup

```bash
# Navigate to backend folder
cd /Users/xivi/Desktop/ᜰ/shift-app/backend

# Install dependencies
npm install

# Start backend (development mode with auto-reload)
npm run dev

# Output should show:
# Server running on http://localhost:5000
# MongoDB Connected: localhost
```

**Backend Available At:** `http://localhost:5000/api`

### Backend Environment Variables (`backend/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/shift-app
JWT_SECRET=shift-app-secret-key-change-in-production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

## Part 3: Frontend Setup

```bash
# Navigate to frontend folder
cd /Users/xivi/Desktop/ᜰ/shift-app/frontend

# Install dependencies (if not already done)
npm install

# Start frontend (Vite dev server)
npm run dev

# Output should show:
# VITE v5.x.x  ready in xxx ms
# ➜  Local:   http://localhost:5173/
```

**Frontend Available At:** `http://localhost:5173`

### Frontend Environment Variables (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Part 4: Test the Application

1. **Open browser:** `http://localhost:5173`
2. **Create account:**
   - Click "Sign Up"
   - Enter username, email, password
   - Submit
3. **Login:**
   - Click "Sign In"  
   - Use your email and password
   - Should redirect to dashboard

---

## API Endpoints

### Authentication
```
POST   /api/auth/signup                - Create account
POST   /api/auth/login                 - Login
GET    /api/auth/profile               - Get user profile (requires token)
PUT    /api/auth/profile               - Update profile (requires token)
```

### Shifts
```
POST   /api/shifts                     - Create shift
GET    /api/shifts                     - Get all shifts
PUT    /api/shifts/:id                 - Update shift
DELETE /api/shifts/:id                 - Delete shift
```

### Expenses
```
POST   /api/expenses                   - Create expense
GET    /api/expenses                   - Get all expenses
PUT    /api/expenses/:id               - Update expense
DELETE /api/expenses/:id               - Delete expense
```

---

## Project Structure

```
shift-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── shiftController.js
│   │   └── expenseController.js
│   ├── middleware/
│   │   └── auth.js               # JWT authentication
│   ├── models/
│   │   ├── User.js
│   │   ├── Shift.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── shiftRoutes.js
│   │   └── expenseRoutes.js
│   ├── .env                      # Environment variables
│   ├── index.js                  # Main server file
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.tsx         # Updated - uses new API
    │   │   ├── Signup.tsx        # Updated - uses new API
    │   │   └── ...
    │   ├── services/
    │   │   └── api.ts            # New - API client
    │   ├── lib/
    │   │   └── auth-context.tsx  # Updated - uses localStorage
    │   └── ...
    ├── .env                      # Environment variables
    └── ...
```

---

## Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Kill process using port
kill -9 <PID>

# Try again
npm run dev
```

### MongoDB connection error
```
Cannot connect to MongoDB at mongodb://localhost:27017
```
**Solution:** Make sure MongoDB is running:
```bash
# If using Docker
docker start shift-app-mongodb

# If using local MongoDB
brew services start mongodb-community
```

### Frontend can't connect to backend
```
Failed to fetch from http://localhost:5000/api
```
**Solutions:**
1. Make sure backend is running: `npm run dev` in `backend/` folder
2. Check `frontend/.env` has `VITE_API_URL=http://localhost:5000/api`
3. Check browser console for full error

### Login/Signup failing
1. Check backend logs for errors
2. Verify MongoDB is connected
3. Check JWT_SECRET is set in `backend/.env`

---

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Change `JWT_SECRET` to a strong secret
3. Use MongoDB Atlas or secure MongoDB instance
4. Deploy to: Heroku, Railway, Render, AWS EC2, etc.

### Frontend
1. Build: `npm run build`
2. Outputs to `dist/` folder
3. Deploy to: Vercel, Netlify, GitHub Pages, AWS S3+CloudFront, etc.
4. Update `VITE_API_URL` to production backend URL

---

## Development Workflow

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

### Terminal 3 (Optional) - MongoDB (if not using Docker)
```bash
brew services start mongodb-community
```

---

## Next Steps

1. ✅ Backend and frontend now work together
2. 📝 Implement features (shifts, expenses, insights, etc.)
3. 🧪 Add tests
4. 🚀 Deploy to production

---

## Questions?

Check the individual README files:
- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
