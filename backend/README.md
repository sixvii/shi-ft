# Shift App Backend

Node.js + Express + MongoDB backend for the Shift App

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` file** with your MongoDB connection string:
   ```bash
   cp .env.example .env
   ```

3. **Start MongoDB:**
   - Using Docker: `docker run -d -p 27017:27017 --name mongodb mongo:latest`
   - Or install MongoDB locally

4. **Start the server:**
   ```bash
   npm run dev    # Development mode with auto-reload
   npm start      # Production mode
   ```

The server will run on `http://localhost:5000`

## API Endpoints

### Auth
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Shifts
- `POST /api/shifts` - Create shift
- `GET /api/shifts` - Get all shifts
- `PUT /api/shifts/:id` - Update shift
- `DELETE /api/shifts/:id` - Delete shift

### Expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses` - Get all expenses
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

## Environment Variables

```env
MONGODB_URI=mongodb://localhost:27017/shift-app
JWT_SECRET=your_jwt_secret_key_change_this_in_production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

## Deploy Backend To Render

This repository includes a Render Blueprint file at `../render.yaml` with the backend service config.

1. Push the repo to GitHub.
2. In Render, click `New +` -> `Blueprint`.
3. Select your GitHub repo and deploy.
4. In Render service env vars, set:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (long random secret)
   - `FRONTEND_URL` (frontend origin only, e.g. `https://your-frontend.example`, comma-separated if multiple)
5. Confirm health check passes at `/api/health`.

The frontend must also be configured with `VITE_API_URL=https://your-backend.onrender.com/api` in its hosting provider's build environment, then rebuilt and redeployed. The backend's `FRONTEND_URL` must match the frontend's origin.

Manual service settings (if not using Blueprint):
- Runtime: `Node`
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

Notes:
- Render injects `PORT` automatically.
- Use MongoDB Atlas for production database hosting.
