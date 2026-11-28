# Tasklane – MERN Task Management System

A full-stack task manager: React + Tailwind + Chart.js on the front, Express + MongoDB (Mongoose) + JWT on the back.

## Features
- Register / login / logout, bcrypt-hashed passwords, JWT auth, protected routes
- Every task is scoped to its owner: users can only read or change their own tasks
- Create, view, edit, delete tasks; mark complete; deadlines; priority (Low/Medium/High); categories
- Search, filter (status, priority, category, overdue), sort (created, due date, priority, title), pagination — filters live in the URL
- Dashboard: total / completed / pending / overdue, completion %, recent tasks, charts (status, priority, 7-day trend, categories)
- Profile & settings: update name/email, change password, delete account
- Responsive sidebar layout (drawer on tablet/mobile)

## Quick start

Requirements: Node 18+, a MongoDB instance (local or Atlas).

```bash
# 1. install everything
npm install                # root (concurrently)
npm run install:all        # backend + frontend

# 2. configure the backend
cp backend/.env.example backend/.env
#   edit backend/.env: set MONGO_URI and a long random JWT_SECRET
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. run API (http://localhost:5000) and client (http://localhost:5173) together
npm run dev
```

In development Vite proxies `/api` to the Express server, so no frontend env file is needed.

### Production
```bash
npm run build      # builds frontend/dist
npm start          # Express serves the API and the built React app (NODE_ENV=production)
```
If the API is hosted on a different origin, set `VITE_API_URL` before building and add the frontend origin to `CLIENT_URL` in the backend env.

## Project structure
```
backend/
  app.js, server.js
  config/db.js
  models/        User.js, Task.js
  controllers/   authController, taskController, userController
  routes/        authRoutes, taskRoutes, userRoutes
  middleware/    auth (JWT), validate, errorHandler
  validators/    express-validator rule sets
frontend/src/
  api/           axios client + service functions
  context/       AuthContext, ToastContext
  components/    Layout, TaskItem, TaskForm, Charts, StatCard, ...
  pages/         Login, Register, Dashboard, Tasks, CreateTask, EditTask, TaskDetails, Profile
  utils/, hooks/
```

## REST API
All `/api/tasks` and `/api/users` routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account → `{ user, token }` |
| POST | `/api/auth/login` | Sign in → `{ user, token }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List tasks. Query: `search, status, priority, category, overdue, sort(createdAt\|dueDate\|priority\|title), order, page, limit` |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Update status (`pending`, `in-progress`, `completed`) |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Dashboard totals, breakdowns, 7-day trend, recent tasks |
| GET | `/api/tasks/categories` | Distinct categories for the user |
| PUT | `/api/users/profile` | Update name / email |
| PUT | `/api/users/password` | Change password |
| DELETE | `/api/users/me` | Delete account and its tasks (requires password) |

Task body: `{ title, description?, priority?, category?, status?, dueDate }` (`dueDate` ISO 8601).
Errors are returned as `{ message, errors?: [{ field, message }] }`.

## Security notes
- Passwords hashed with bcrypt (cost 12; `bcryptjs`, the pure-JS implementation, so no native build step). Never returned by the API (`select: false` + `toJSON` transform).
- `JWT_SECRET` and DB URI only come from environment variables; the server refuses to start without them. `.env` is git-ignored.
- All input validated server-side (express-validator) and again in the UI; request bodies capped at 10 kB; operator-injection payloads rejected by type checks; search text is regex-escaped.
- Helmet headers, CORS allow-list, rate limiting on auth routes, generic "invalid email or password" message.
- The token is kept in `localStorage` for simplicity. For stricter setups, switch to an httpOnly cookie.
# Task-Management
