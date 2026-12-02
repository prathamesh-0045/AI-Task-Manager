# AI Task Manager

A portfolio full-stack task management application built with **React**, **Spring Boot**, and **MySQL**. It includes registration/login, JWT-protected task endpoints, task ownership checks, a dashboard, and a task-suggestion endpoint.

> **Status:** Development / portfolio project. The current security branch contains recent authentication and task-ownership changes, but a successful build, automated test run, migration, and end-to-end deployment verification have not yet been recorded. Do not treat this as production-ready.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Chart.js, react-calendar |
| Backend | Java 17, Spring Boot 3.5.3, Spring Web, Spring Data JPA, Spring Security |
| Database | MySQL, Hibernate |
| Authentication | BCrypt password hashing, signed JWT bearer tokens |
| API documentation | Springdoc OpenAPI / Swagger UI dependency |
| Build | Maven Wrapper, npm |

## Features

- User registration and login endpoints.
- BCrypt password hashing.
- JWT generation at login and JWT validation in the Spring Security filter chain.
- Stateless backend security: authentication endpoints and API documentation are public; other routes require authentication.
- Task CRUD endpoints scoped to the authenticated user's email.
- Dashboard with task statistics, search, status/priority filters, charts, calendar, and task cards.
- Axios request interceptor attaches the stored bearer token.
- Task suggestion endpoint currently returns a deterministic placeholder response; it is **not yet a live Gemini integration**.

## Architecture

```text
React + Vite browser app
  |-- Login / Register / Dashboard
  |-- Task form and task cards
  |-- Axios client (Bearer JWT)
  |
  v
Spring Boot REST API
  |-- AuthController -> AuthService -> UserRepository
  |-- JWT filter + SecurityConfig
  |-- TaskController -> TaskService -> owner-scoped TaskRepository
  |-- AiController -> GeminiService (placeholder)
  |
  v
MySQL
  |-- users
  |-- tasks (owner_id relationship)
```

## Repository structure

```text
AI-Task-Manager/
├── ai-task-backend/
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/main/
│       ├── java/com/example/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   ├── security/
│       │   └── service/
│       └── resources/application.properties
└── ai-task-frontend/
    ├── package.json
    └── src/
        ├── api/
        ├── components/
        ├── pages/
        └── services/
```

## Run locally

### Prerequisites

- JDK 17
- Node.js version compatible with the Vite version in `ai-task-frontend/package.json`
- MySQL
- Git

### 1. Clone

```bash
git clone https://github.com/prathamesh-0045/AI-Task-Manager.git
cd AI-Task-Manager
```

To test the current in-progress changes, check out the `fix/jwt-auth-task-ownership` branch.

### 2. Configure backend environment

Create a local MySQL database named `ai_task_manager`, then configure these environment variables for the backend:

| Variable | Purpose |
|---|---|
| `DB_URL` | JDBC URL, e.g. `jdbc:mysql://localhost:3306/ai_task_manager` |
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `JWT_SECRET` | Base64-encoded random secret; must decode to at least 32 bytes |
| `JWT_EXPIRATION_MS` | Optional token lifetime in milliseconds; defaults to 86400000 |
| `APP_CORS_ALLOWED_ORIGINS` | Comma-separated exact frontend origins, e.g. `http://localhost:5173` |
| `GEMINI_API_KEY` | Optional placeholder configuration; current service does not call Gemini |

Never commit real passwords, signing keys, or provider API keys. If any credential was previously committed to Git history and is real, rotate it; removing it from the latest file does not remove it from earlier commits.

### 3. Start backend

Windows:

```powershell
cd ai-task-backend
.\mvnw.cmd spring-boot:run
```

macOS / Linux:

```bash
cd ai-task-backend
chmod +x mvnw
./mvnw spring-boot:run
```

The default Spring Boot port is 8080 unless overridden.

### 4. Configure and start frontend

Create `ai-task-frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Then:

```bash
cd ai-task-frontend
npm install
npm run dev
```

Vite prints the frontend URL in the terminal (normally `http://localhost:5173`).

### 5. Frontend checks

```bash
npm run lint
npm run build
```

### 6. Backend tests

```bash
./mvnw test
```

On Windows use `mvnw.cmd test`. These commands are instructions only; no successful execution is claimed by this README update.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Verify credentials and return JWT |
| GET | `/api/tasks` | List tasks belonging to authenticated user |
| POST | `/api/tasks` | Create task for authenticated user |
| PUT | `/api/tasks/{id}` | Update own task |
| DELETE | `/api/tasks/{id}` | Delete own task |
| GET | `/api/ai/generate` | API test response |
| POST | `/api/ai/generate` | Placeholder task suggestion |

Protected endpoints expect:

```http
Authorization: Bearer <JWT>
```

A task belonging to another user should not be readable, editable, or deletable through the owner-scoped task repository methods.

## Important limitations and follow-up work

1. **Database migration:** Existing task rows created before ownership was introduced may have a null `owner_id`. Back up the database and decide how to safely assign or archive legacy tasks before enforcing a non-null constraint. Do not assign old tasks to an arbitrary user.
2. **Registration validation:** Add `@Valid`, input constraints, consistent validation errors, and safe duplicate-email handling.
3. **AI integration:** `GeminiService` currently constructs a fixed response. Implement and test a real provider call before advertising live AI generation.
4. **Frontend token storage:** The current browser client stores the JWT in local storage. This is vulnerable to token theft if an XSS vulnerability exists; consider an HttpOnly Secure SameSite cookie design for a production deployment.
5. **Error handling:** Add a consistent JSON error response contract for authentication, validation, missing tasks, and unexpected failures.
6. **Testing:** Add backend tests for login, invalid/expired JWTs, task ownership isolation, and CRUD; add frontend tests for auth and task forms.
7. **Deployment:** Set the actual production frontend origin in `APP_CORS_ALLOWED_ORIGINS` and the backend URL in `VITE_API_BASE_URL`.

## Verification status

The changes in this branch have been committed, but this update does not claim that Maven tests, frontend lint/build, database migration, or browser-based end-to-end tests have passed. Verify these before merging the pull request.

## License

No license file has been confirmed. Add a license if you intend to grant others explicit reuse rights.
