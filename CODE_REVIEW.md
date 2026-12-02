# Static Code Review — AI Task Manager

**Review scope:** Static inspection of the source on `main`. No build, automated tests, or live deployment verification was performed.

## Critical findings

1. **Exposed database credential** — `ai-task-backend/src/main/resources/application.properties` contains a hosted MySQL URL, username, and password. Treat the credential as compromised: rotate it immediately, remove secrets from tracked configuration, use environment variables/secrets management, and review Git history. Removing it in a later commit does not erase it from history.

2. **Task API is publicly accessible** — `SecurityConfig.java` ends with `anyRequest().permitAll()`. Task routes do not identify an owner, and the `Task` entity has no user relationship. Anyone who can reach the API may access or change the shared task collection. Implement authentication and per-user authorization before deployment.

3. **JWT is generated but not validated** — `JwtService.java` uses a hard-coded signing key. `JwtAuthenticationFilter.java` is empty and is not registered in the security chain. Load a strong secret externally, validate signature and expiry, register the filter, use stateless sessions, and protect task routes.

4. **Frontend stores a dummy token** — `ai-task-frontend/src/pages/Login.jsx` ignores the token returned by the login API and stores the literal `dummy-token`. `ProtectedRoute.jsx` only checks whether a value exists; it is not a security boundary. Complete the real login flow and enforce authorization server-side.

## High-priority functional findings

5. **Undefined AI click handler** — `ai-task-frontend/src/pages/TaskForm.jsx` calls `handleGenerateAI`, but this function is not defined in the component. The AI button will fail when clicked.

6. **Gemini is not integrated yet** — `GeminiService.java` injects `gemini.api.key` but does not make a Gemini request. It returns a locally constructed response with fixed priority and estimated time. Describe this as a placeholder until a real provider call is implemented and tested.

7. **CORS policy is permissive and duplicated** — `CorsConfig.java` allows all origins, headers, and methods, while controllers also declare origin lists. Consolidate this into one explicit allowlist for the actual frontend origins and required methods/headers.

## Other improvements

8. Add DTO validation and use `@Valid` for task, registration, and login requests.
9. Return consistent 404 responses for missing tasks; replace bare `orElseThrow()` and unhandled delete cases with a domain-specific error contract.
10. In `Dashboard.jsx`, task-loading failures display the misleading message “AI Generation Failed”; use a task-specific error state.
11. Replace the hard-coded backend URL in `src/api/axios.js` with environment-based configuration.
12. Review the WebFlux dependency: the controllers are Spring MVC style and the project already includes `spring-boot-starter-web`. Remove WebFlux if it is not needed.
13. Review SQL logging and Hibernate `ddl-auto=update` before deployment.

## Positive structure

- Backend separates controllers, services, repositories, DTOs, entities, and configuration.
- Constructor injection is used in key services/controllers.
- Passwords are encoded using BCrypt.
- Frontend API calls are separated into service modules.
- Dashboard UI is split into reusable components.
- Maven Wrapper is included.

## Verification checklist

- [ ] Rotate exposed database credential and remove secrets from tracked files/history.
- [ ] Implement JWT validation and secure task endpoints.
- [ ] Add task ownership and per-user repository queries.
- [ ] Replace dummy frontend token with the actual authentication response.
- [ ] Define and wire the AI button handler.
- [ ] Implement actual Gemini integration or label the endpoint as a placeholder.
- [ ] Restrict and consolidate CORS.
- [ ] Add validation and consistent API error responses.
- [ ] Add backend tests for registration, login, authorization, and task CRUD.
- [ ] Run Maven tests and frontend lint/build.
- [ ] Verify deployed URLs and record only confirmed working behavior.

**Scope note:** These findings are based on static source inspection. This document does not certify that the application builds, passes tests, is secure, or is production-ready.
