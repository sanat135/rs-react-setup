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

## 2026-12-13 — Session 2: Weather API

### Decision

I chose Open-Meteo as the weather data provider.

### Justification

I chose to use real data from an API rather than a local file, because this allows the application to operate under conditions that closely resemble a real-world environment.

### Concepts learned

- Geocoding and geographic coordinates.
- Fetching weather data using REST API.
- Asynchronous requests and error handling.

## 2026-12-13 — Session 2: Weather API

### Decisions

#### 1. Weather data provider

I chose Open-Meteo because it does not require
registration or an API key.

#### 2. Error handling

I chose try/catch to handle errors in one place
and keep error handling organized.

### Concepts learned

- REST API requests.
- Geocoding and geographic coordinates.
- Asynchronous functions with async/await.
- Error handling using try/catch.

## 2026-12-13 — Session 3: Search component

### Decision

I chose to manage the city input and temperature units
inside the SearchBar component using useState.

### Justification

I chose local state to reduce the number of props passed
between components and keep form management simple

## 2026-12-13 — Session 4: Weather fetching

### Decision

I chose AbortController to cancel previous weather requests
and reduce unnecessary network usage.

### Concepts learned

- React useEffect and cleanup functions.
- Cancelling HTTP requests with AbortController.
- Handling asynchronous operations.

## 2026-12-13 — Weather dashboard UI and weather icons

### Implemented

- Added a responsive dark theme inspired by Apple Weather.
- Added custom SVG weather icons.
- Integrated weather codes from the Open-Meteo API.
- Extracted the WeatherCard component.
- Added dynamic weather descriptions.

### Decisions

- Used custom SVG icons instead of external icon libraries.
- Kept weather code mapping inside WeatherIcon.
- Separated weather presentation from application state.
- Split SVG elements into smaller reusable components.

## 2026-12-13 — Saved locations and weather refresh

### Implemented

- Added saved locations management using useReducer.
- Created a reusable useLocalStorage hook.
- Added persistent storage for saved cities.
- Prevented duplicate locations.
- Implemented individual weather refresh.
- Added automatic refresh on page load.
- Added independent loading and error states.
- Added the last update time.
- Implemented request cancellation with AbortController.
- Added responsive saved location cards.

### Decisions

- Used useReducer for centralized location management.
- Used useEffect for automatic localStorage synchronization.
- Separated SavedLocationCard from SavedLocations.
- Used coordinates as unique location identifiers.
- Selected a vertical layout inspired by Apple Weather.

## 2026-12-13 — Error Boundary implementation

### Implemented

- Added a class-based ErrorBoundary component.
- Implemented fallback UI with a dark theme.
- Added error logging via componentDidCatch.
- Added a Throw error button for demonstration.
- Implemented recovery using the Try again button.

### Decisions

- Used an application-level Error Boundary.
- Selected a fallback card matching the dashboard design.
- Triggered errors during rendering instead of directly
  inside event handlers.
- Used state reset for recovery without reloading the page.

## 2026-12-13 — Unit and integration testing

### Implemented

- Added unit tests for weather API services.
- Added tests for the locations reducer.
- Added tests for the useLocalStorage hook.
- Added tests for SearchBar and WeatherIcon.
- Added tests for saved locations and individual weather refresh.
- Added ErrorBoundary and recovery tests.
- Added integration tests for the main application.
- Tested request cancellation and error handling.

### Decisions

- Used Vitest and React Testing Library.
- Mocked external API requests.
- Tested user interactions and component behavior.
- Used integration tests to verify interactions between components.

### Coverage results

- Statements: 98.27%
- Branches: 92.15%
- Functions: 98.27%
- Lines: 98.07%
