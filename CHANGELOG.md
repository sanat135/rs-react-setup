# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Initial architecture decisions

### 1. Router selection

- Options considered: React Router and TanStack Router.
- Decision: React Router.
- Justification: I want to learn a widely used routing library with extensive documentation and practical examples.

### 2. Routing mode

- Options considered: Declarative Mode and Data Mode.
- Decision: Declarative Mode.
- Justification: I already have experience with useEffect from the Weather Dashboard project and want to strengthen my understanding of data fetching and component lifecycle.

### 3. URL structure

- Options considered: Query parameters only or a combination of path and query parameters.
- Decision: /character/5?page=2&search=rick
- Justification: Separating the character identifier from pagination and search parameters makes navigation clearer and allows the application to preserve the current page and search when closing character details.

### 4. End-to-end testing strategy

- Options considered: Inline tests and Page Object Model.
- Decision: Inline Playwright tests.
- Justification: For a small application, inline scenarios are easier to read and maintain without introducing additional abstraction.

### 5. UI design

- Decision: Dark theme with green accents.
- Responsive character cards, status indicators, pagination and a detail panel.

## 2026-12-21 — Routing and application structure

- Implemented BrowserRouter, Routes and nested Route components.
- Created a shared Layout component with navigation and Outlet.
- Added the catalog, About and 404 pages.
- Implemented invalid page parameter normalization using Navigate with replace.

## 2026-12-21 — API integration

- Integrated the Rick and Morty REST API.
- Created TypeScript interfaces for character data and API responses.
- Separated API services from presentation components.
- Implemented useCharacters and useCharacterDetails custom hooks.
- Added loading indicators, empty results and error handling.
- Used AbortController to cancel outdated requests.

## 2026-12-21 — Search and pagination

- Implemented URL-driven pagination using useSearchParams.
- Added character search by name.
- Reset pagination to page 1 when submitting a search.
- Preserved search parameters during pagination.
- Added a Clear button.
- Kept the submitted search and current page in the URL.

## 2026-12-21 — Character details

- Implemented the master-detail layout through a nested Outlet.
- Used useParams to retrieve the character ID.
- Used useLocation to preserve query parameters.
- Used useNavigate to close the details panel.
- Added character information and selected-card highlighting.
- Implemented responsive styling for the details panel.

## 2026-12-21 — Unit and integration testing

- Used Vitest and React Testing Library.
- Mocked external network requests with vi.stubGlobal.
- Tested routing, navigation, search and pagination.
- Tested character details and error handling.
- Tested invalid URL parameters and the 404 page.

### Coverage results

- Statements: 98.11%
- Branches: 82.69%
- Functions: 100%
- Lines: 98.07%

## 2026-12-21 — End-to-end testing

- Implemented 13 Playwright tests using inline scenarios.
- Used page.route to mock external API responses.
- Used role-based locators and web-first assertions.
- Tested browser Back and Forward navigation.
- Tested pagination and URL synchronization.
- Tested opening and closing character details.
- Tested search, empty results and invalid parameters.
- Tested direct navigation, page reload and the 404 page.
- Ran tests against the production build.

Result: 13 passed, 0 failed.

## AI assistance

AI assistance was used to compare architectural approaches,
suggest implementation code and test scenarios, troubleshoot
lint warnings and explain React Router concepts.

I selected the routing approach, URL structure, testing strategy
and visual theme. I applied the suggested code, ran the application
and checked the build, coverage and Playwright results.
