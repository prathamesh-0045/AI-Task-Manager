<div align="center">

<img src="assets/taskpilot-banner.svg" alt="TaskPilot AI Task Manager banner" width="100%"/>

**Plan smarter. Prioritize better. Make progress every day.**

[Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Gemini status](#gemini-integration--current-limitation)

</div>

---

# TaskPilot — AI Task Manager

A full-stack task management application built with **React** and **Spring Boot**. TaskPilot provides authenticated personal workspaces, task tracking, priorities, due dates, search, filtering, a calendar view, and progress charts.

> **Project status:** Core authentication and task-management flows are implemented. The current `GeminiService` in the repository still returns a demo response; it does **not yet call the Gemini API**. The AI suggestion button should therefore be treated as a placeholder until the service is connected and tested with a valid Gemini API key.

## Features

- User registration and login with password hashing and JWT-based authentication
- User-specific task ownership
- Create, view, update, and delete tasks
- Task status and priority tracking
- Due dates, calendar view, search, and filters
- Dashboard statistics and progress charts
- React frontend with a Spring Boot REST API
- MySQL persistence

## Architecture

<div align="center">

```mermaid
flowchart LR
    A[React + Vite Frontend] <-->|REST API / JWT| B[Spring Boot Backend]
    B <--> C[(MySQL Database)]
    B -. planned integration .-> D[Google Gemini API]
```

</div>

The Gemini connection is shown as planned because the current service implementation is still a demo placeholder.

## Application visuals

The banner above is a custom project illustration, not a screenshot of a running application. Add real product screenshots here as they become available:

| Dashboard | AI task suggestions |
| --- | --- |
| `Add dashboard screenshot to assets/dashboard.png` | `Add AI screen screenshot to assets/ai-assistant.png` |

| Calendar | Analytics |
| --- | --- |
| `Add calendar screenshot to assets/calendar.png` | `Add analytics screenshot to assets/analytics.png` |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Backend | Java 17, Spring Boot 3.5.x, Spring Security, Spring Data JPA |
| Authentication | JWT, BCrypt |
| Database | MySQL 8 |
| API documentation | Springdoc / OpenAPI |
| Build tools | npm, Maven |

## Repository structure

```text
AI-Task-Manager/
├── assets/
│   └── taskpilot-banner.svg
├── ai-task-backend/
│   ├── src/main/java/com/example/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   ├── src/main/resources/
│   ├── pom.xml
│   └── mvnw
├── ai-task-frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

Install the following before running the application:

- Java JDK 17
- MySQL 8
- Node.js 20 or later and npm
- Git

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/prathamesh-0045/AI-Task-Manager.git
cd AI-Task-Manager
```

### 2. Configure the database

Start MySQL and create the database:

```sql
CREATE DATABASE ai_task_manager;
```

Use a MySQL account that has permission to access this database. Do not use a production database root account for a deployed application.

### 3. Configure backend environment variables

The backend reads configuration from environment variables. Do not commit API keys, passwords, or JWT secrets to GitHub.

Example PowerShell configuration (run these commands in the same terminal used to start Spring Boot):

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/ai_task_manager?useSSL=false&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"

# Generate a fresh 256-bit secret for local development
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)

# Optional: required only after the Gemini integration is implemented
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
$env:GEMINI_API_MODEL = "gemini-2.5-flash"
```

The matching properties should use environment placeholders, for example:

```properties
server.port=${SERVER_PORT:8080}
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/ai_task_manager?useSSL=false&serverTimezone=UTC}
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD}
app.jwt.secret=${JWT_SECRET}
app.jwt.expiration-ms=${JWT_EXPIRATION_MS:86400000}
gemini.api.key=${GEMINI_API_KEY:}
gemini.api.model=${GEMINI_API_MODEL:gemini-2.5-flash}
```

If your local `application.properties` still contains literal credentials or a literal API key, replace them with environment placeholders. If a real key was ever committed or shared, revoke it and create a new one. Never paste secrets into screenshots, chat messages, source files, or commits.

### 4. Run the backend

Open a terminal:

```powershell
cd ai-task-backend
.\mvnw.cmd clean spring-boot:run
```

The API should start at `http://localhost:8080`.

If startup fails, inspect the **first** `Caused by:` message in the console. Common configuration issues include a missing `JWT_SECRET`, incorrect MySQL credentials, or a database service that is not running.

### 5. Run the frontend

Open a second terminal:

```powershell
cd ai-task-frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

If the backend URL is different, configure `VITE_API_BASE_URL` in the frontend environment, for example:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Restart the Vite development server after changing environment variables.

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| Task routes | `/api/tasks` | Manage the authenticated user's tasks |
| GET | `/api/ai/generate` | AI endpoint health check |
| POST | `/api/ai/generate` | Request a task suggestion (currently demo implementation) |

For protected endpoints, send the token returned by login as:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The exact task sub-routes and request fields are defined in the controller and DTO classes in `ai-task-backend/src/main/java/com/example`.

## Gemini integration — current limitation

The current `GeminiService.generateTask()` implementation constructs a hard-coded demo response. Although the service reads `gemini.api.key`, it does not currently use that key or send an HTTP request to Google Gemini. Adding a key to `application.properties` alone will not activate AI generation.

To enable real AI suggestions, the service must be implemented to call the Gemini `generateContent` API, handle non-2xx responses and timeouts, parse the model response, validate the returned fields, and report safe errors to the frontend. Keep the Gemini key on the backend only; never expose it through a `VITE_*` frontend variable.

## Security notes

- Keep `.env`, local secrets, and credentials out of version control.
- Use a strong, randomly generated JWT secret and rotate it if exposed.
- Use BCrypt for password storage; never store plaintext passwords.
- Keep task queries scoped to the authenticated user.
- Restrict CORS origins to the frontend domains you actually use.
- Use HTTPS and managed secrets when deploying.
- Avoid enabling verbose Spring Security trace logging in production.

## Development checklist

- [ ] Verify MySQL is running and the database credentials are correct.
- [ ] Set `JWT_SECRET` in the backend terminal.
- [ ] Start the Spring Boot backend.
- [ ] Start the React frontend.
- [ ] Register a test account and sign in.
- [ ] Create, update, filter, and delete a task.
- [ ] Verify that one user cannot access another user's tasks.
- [ ] Implement and test the real Gemini API integration before describing AI generation as active.

## License

Add a license file before redistributing this project. Until then, no license is explicitly granted by this repository.
