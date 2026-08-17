# ExamFlow — Complete MERN MCQ Exam System

ExamFlow is a client-server examination platform built with React, Node.js, Express, and MongoDB. It provides role-based dashboards, exactly 10 MCQs per exam, secure server-side answer evaluation, countdown timing, automatic timeout submission, and immediate scoring.

## Features

- Login and student self-registration with hashed passwords and JWT authentication
- Student, examiner, and admin roles with server-enforced permissions
- Examiner exam scheduling and management
- Admin access to all exams, users, results, account roles, and account status
- Exactly 10 questions per exam, four options per question, one correct answer
- Server-timestamped exam attempts and a client countdown timer
- Correct answers never sent to the student client
- Instant server-side evaluation with correct, incorrect, unanswered, raw score, and percentage totals
- Duplicate-attempt protection and one submission per student per exam
- Responsive React interface
- Seed script with three demo users and a ready-to-take exam
- Fully clickable role-aware sidebar for Dashboard, Exams, Results, and Admin Users
- Docker Compose configuration for local MongoDB

## Project structure

```text
mern-project/
├── client/                 React + Vite client
│   ├── src/App.jsx         Auth, dashboards, exam runner and results
│   ├── src/api.js          Authenticated HTTP client
│   └── src/styles.css      Responsive interface
├── server/                 Node + Express API
│   ├── src/models/         User, Exam and Submission schemas
│   ├── src/routes/         Auth, exams, results and admin users
│   ├── src/middleware/     JWT authorization and error handling
│   ├── src/utils/          Evaluation logic
│   ├── src/seed.js         Demo data
│   └── tests/              Evaluation unit tests
└── docker-compose.yml      MongoDB service
```

## Run locally

Requirements: Node.js 20+, npm, and either Docker or a local MongoDB instance.

1. Start MongoDB from the project root:

   ```bash
   docker compose up -d
   ```

2. Configure and start the API:

   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run seed
   npm run dev
   ```

3. In a second terminal, start the React client:

   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```

4. Open `http://localhost:5173`.

If you previously ran the older seed while testing and want a completely fresh demo attempt, run `npm run seed` again inside `server`. The seed command intentionally recreates the demo users, exam, and submissions.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@examflow.dev` | `Admin123!` |
| Examiner | `examiner@examflow.dev` | `Examiner123!` |
| Student | `student@examflow.dev` | `Student123!` |

Public registration always creates a student account. An admin can promote a user to examiner, preventing a visitor from granting themselves elevated permissions.

## Core API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register student |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Signed in | Current account |
| GET | `/api/exams` | Signed in | List permitted exams |
| POST | `/api/exams` | Examiner/Admin | Create exactly 10-MCQ exam |
| PUT | `/api/exams/:id` | Owner/Admin | Update exam |
| DELETE | `/api/exams/:id` | Owner/Admin | Delete exam |
| POST | `/api/exams/:id/start` | Student | Start or resume timed attempt |
| POST | `/api/exams/:id/submit` | Student | Evaluate and store result |
| GET | `/api/results` | Signed in | Role-scoped results |
| GET | `/api/users` | Admin | List accounts |
| PATCH | `/api/users/:id` | Admin | Change a role, name, or active status |

## Evaluation and timing rules

The server reads the answer key directly from MongoDB. A correct answer receives the configured marks; wrong and unanswered answers receive zero. The score percentage is rounded to the nearest integer. Starting an exam writes an authoritative `startedAt` timestamp. Submission compares current server time with `startedAt + durationMinutes`; late submissions are stored as `timed-out` while still receiving an evaluated result.

## Production checklist

- Use a managed MongoDB deployment and restrict its network access.
- Replace `JWT_SECRET` with a long cryptographically random value.
- Serve both applications over HTTPS and set the exact production `CLIENT_URL`.
- Add rate limiting to login and registration routes.
- Use secure, HTTP-only cookies instead of browser storage if deploying publicly.
- Add email verification, password reset, audit logs, and exam availability windows as the next security layer.
