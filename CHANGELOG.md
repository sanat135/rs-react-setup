# Decision log — Character Catalog (Task 2)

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

- Options considered: query parameters only or a combination of path and query parameters.
- Decision: /character/5?page=2&search=rick
- Justification: Separating the character identifier from pagination and search parameters makes navigation clearer and allows the application to preserve the current page and search when closing a character's details.

### 4. End-to-end testing strategy

- Options considered: Inline tests and Page Object Model.
- Decision: Inline Playwright tests.
- Justification: For a small application, inline scenarios are easier to read and maintain without introducing additional abstraction.

### 5. UI design

- Decision: Dark theme with green accents.
- The application will include responsive character cards, status indicators, pagination and a detail panel.

### AI assistance

AI assisted with comparing architectural options, suggesting possible justifications and planning the implementation steps. I reviewed and accepted the decisions above.
