# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Session 1: Project setup and architecture

### What I did

- Installed project dependencies using pnpm.
- Verified the initial tests and production build.
- Reviewed the project requirements.

### Decisions

#### 1. State management — useReducer

I chose useReducer to centralize saved location management
and keep state updates in one place.

#### 2. Custom hooks — useLocalStorage

I chose to keep weather fetching inside components using
useEffect to reduce the number of files and keep the
initial project structure simple.

#### 3. Testing strategy — Vitest mocks

I chose Vitest mocks instead of MSW.

Justification: I chose Vitest mocks because they are easier to configure
and allow me to test API responses without real network requests.

#### 4. Design

I chose a dark interface inspired by Apple Weather.

### Concepts learned

- Differences between useState and useReducer.
- Custom hooks and reusable logic.
- Mocking external API requests.
