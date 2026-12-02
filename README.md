# AI Task Manager

A full-stack task-management application built with **React**, **Spring Boot**, and **MySQL**. The repository contains a React/Vite frontend and a Java 17/Spring Boot backend, with task CRUD endpoints, registration/login endpoints, a dashboard UI, and an AI-task endpoint currently implemented as a placeholder.

> **Project status:** Portfolio / learning project. The repository has not been independently built or deployed as part of this documentation update. Some advertised flows need fixes before the application should be described as production-ready. See [Code review and known limitations](CODE_REVIEW.md).

## Repository overview

| Layer | Technologies found in the source |
|---|---|
| Frontend | React 19, Vite 8, React Router, Axios, Chart.js, react-calendar, Tailwind CSS 4 Vite plugin |
| Backend | Java 17, Spring Boot 3.5.3, Spring Web, Spring Data JPA, Spring Security, Bean Validation |
| Persistence | MySQL, Hibernate |
| Authentication-related code | BCrypt password encoder, JWT token generation, browser local storage |
| API documentation | Springdoc OpenAPI / Swagger UI dependency |
| Build tools | Maven Wrapper, npm |

## Current features in the code

- Task creation, listing, updating, and deletion API routes under `/api/tasks`.
- Registration and login API routes under `/api/auth`.
- Password hashing with BCrypt in the registration service.
- JWT generation in the backend login service.
- Dashboard UI with task statistics, search, status/priority filters, charts, calendar, and task cards.
- Frontend API client with an Axios request interceptor that attaches a locally stored token.
- An AI task-generation endpoint at `POST /api/ai/generate`.

**Important AI limitation:** The current `GeminiService` does not call Gemini. It constructs a fixed response from the supplied prompt. The AI endpoint is therefore a placeholder, not a working Gemini integration.

**Important authentication limitation:** The backend currently permits all requests, the JWT filter class is empty, and the login page stores a dummy token rather than the JWT returned by the API. The protected frontend route therefore checks only for the presence of a local-storage value; this is not secure backend authorization.

## Architecture

```text
Browser
  |
  v
React + Vite application
  |-- Pages: Login, Register, Dashboard, TaskForm
  |-- Components: Navbar, TaskCard, StatsCards, Charts,
  |               CalendarView, SearchBar, FilterBar
  |-- Axios API client
  |
  v
Spring Boot REST API
  |-- AuthController  -> AuthService -> UserRepository
  |-- TaskController  -> TaskService -> TaskRepository
  |-- AiController    -> GeminiService (placeholder response)
  |
  v
MySQL database
```

## Repository structure

```text
AI-Task-Manager/
├── ai-task-backend/
│   ├── pom.xml
│   ├── mvnw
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
│       └── resources/
│           └── application.properties
└── ai-task-frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/
        ├── components/
        ├── pages/
        └── services/
```

## Run locally

### Prerequisites

- JDK 17
- Node.js and npm (use a Node version compatible with the Vite version in `ai-task-frontend/package.json`)
- MySQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/prathamesh-0045/AI-Task-Manager.git
cd AI-Task-Manager
```

### 2. Configure the backend database

Before starting the backend, configure a local MySQL database and update `ai-task-backend/src/main/resources/application.properties` with your own local database URL, username, and password.

**Security warning:** The current committed `application.properties` contains a database credential. Treat it as exposed: rotate/revoke that credential immediately, remove secrets from the source file, and move configuration to environment variables or a secrets manager. Do not reuse the committed credential. The application currently reads `gemini.api.key`, but the AI service does not yet use that key to call Gemini.

### 3. Start the backend

Windows PowerShell / Command Prompt:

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

The Spring Boot application uses its configured server port (8080 by default unless overridden).

### 4. Start the frontend

Open a second terminal:

```bash
cd ai-task-frontend
npm install
npm run dev
```

Vite prints the local development URL in the terminal (normally `http://localhost:5173`).

### Frontend build and lint

From `ai-task-frontend`:

```bash
npm run build
npm run lint
```

These commands are documented from the package scripts; they have **not** been executed as part of this README update.

## API routes found in the source

| Method | Endpoint | Current implementation |
|---|---|---|
| POST | `/api/auth/register` | Registers a user and hashes the password with BCrypt |
| POST | `/api/auth/login` | Checks credentials and returns a generated JWT |
| GET | `/api/tasks` | Returns all tasks |
| POST | `/api/tasks` | Creates a task |
| PUT | `/api/tasks/{id}` | Updates a task |
| DELETE | `/api/tasks/{id}` | Deletes a task |
| GET | `/api/ai/generate` | Simple API health/test response |
| POST | `/api/ai/generate` | Returns a fixed placeholder task response; no Gemini request is made |

Request and response DTOs are in `ai-task-backend/src/main/java/com/example/dto`.

## Configuration notes

- The frontend Axios client currently uses a hard-coded hosted backend URL. Make it configurable (for example, with a Vite environment variable) before using different environments.
- CORS settings are defined in more than one place and currently include a wildcard origin in `CorsConfig`. Consolidate CORS configuration and restrict allowed origins before deployment.
- The backend currently uses Hibernate schema auto-update and SQL logging. Review these settings before production use.
- Do not commit API keys, database passwords, JWT signing keys, or other credentials.

## Testing status

No automated test results are claimed in this README. The backend includes Spring Boot test dependencies and the frontend defines a lint script, but the presence of dependencies/scripts does not prove that tests or builds pass.

## Next engineering priorities

1. Rotate the database credential already committed to the repository and remove secrets from tracked configuration.
2. Complete JWT authentication end-to-end: validate tokens in a filter, register the filter, protect task endpoints, and return/store the actual login token.
3. Enforce user ownership on task queries and mutations; currently task endpoints operate on all tasks without user scoping.
4. Implement the Gemini API call or rename the feature so it does not claim live AI generation.
5. Fix the frontend AI action: `TaskForm.jsx` references `handleGenerateAI`, which is not defined in that component.
6. Add request validation, consistent error responses, and tests for auth and task CRUD.
7. Replace hard-coded service URLs and consolidate CORS configuration.
8. Run backend tests, frontend lint/build, and manual API checks; record only verified results.

## License

No license file is currently present. Add a license before explicitly granting reuse rights.
