# Decision log — Mini-shop (Task 3)

## 2026-12-28 — Initial architecture decisions

### 1. State management

- Options considered: Redux Toolkit and Zustand.
- Decision: Redux Toolkit.
- Justification: Redux Toolkit provides a predictable state
  management structure with slices, actions and selectors.
  It also supports Redux DevTools and integrates with RTK Query
  for the next assignment.

### 2. Product data source

- Options considered: FakeStore API and local JSON.
- Decision: FakeStore API.
- Justification: An external API allows the application to
  demonstrate asynchronous data fetching, loading states
  and error handling in realistic conditions.

### 3. Store structure

- Decision: Separate products and cart slices.
- Justification: Separating products and cart data improves
  maintainability and prevents unnecessary data duplication.
  Cart items contain only product IDs and quantities.
  Product information remains in the products slice.
  Total price and item count are calculated using selectors
  instead of storing redundant values.

### 4. Cart persistence

- Options considered: Store subscription and custom React hook.
- Decision: Custom hook with localStorage.
- Justification: A custom hook separates persistence logic
  from business logic and allows the cart to be restored
  after a page reload without requiring a backend.

### 5. Navigation

- Options considered: React Router, TanStack Router and no router.
- Decision: React Router.
- Justification: React Router supports client-side navigation
  without full page reloads. It allows the Redux store to remain
  available across different pages and builds on experience
  gained during the previous routing assignment.

### 6. Context API vs Redux Store

- Decision: React Context API for theme management and
  Redux Toolkit for products and cart state.
- Justification: Theme changes are relatively infrequent and
  affect the entire application, making Context suitable.
  Cart updates occur more frequently and require selective
  subscriptions. Redux selectors allow components to subscribe
  only to the data they need, reducing unnecessary re-renders.

### 7. Testing strategy

- Unit tests: Vitest and React Testing Library.
- End-to-end tests: Playwright.
- Decision: Inline selectors.
- Justification: Inline selectors keep short test scenarios
  readable and make user interactions easy to follow without
  introducing unnecessary abstraction.

Planned scenarios:

- Adding products to the cart.
- Increasing and decreasing quantities.
- Removing products from the cart.
- Calculating total price and item count.
- Cart persistence across navigation.
- Cart persistence after page reload.
- Switching between light and dark themes.
- Handling API errors and loading states.

### 8. UI design

- Project name: NOVA STORE.
- Responsive product catalog.
- Light and dark themes.
- Purple accent colors.
- Product cards with images and prices.
- Shopping cart with quantity controls.
- Persistent cart summary.

### AI assistance

AI assisted with comparing architectural options,
suggesting architectural justifications, explaining
technical concepts and planning implementation steps.

### TODO

- Configure Redux Toolkit.
- Implement product fetching.
- Implement shopping cart functionality.
- Implement localStorage persistence.
- Implement theme management.
- Implement responsive design.
- Add unit and integration tests.
- Add Playwright end-to-end tests.
- Deploy the application.

## 2026-12-28 — Redux Toolkit implementation

- Configured Redux Toolkit and React Redux.
- Implemented separate products and cart slices.
- Implemented asynchronous product fetching with createAsyncThunk.
- Added loading, success and error states.
- Implemented memoized selectors using createSelector.
- Added typed Redux hooks.
- Implemented immutable cart updates.

## 2026-12-28 — User interface and persistence

- Implemented responsive product catalog.
- Added product search and category filtering.
- Implemented shopping cart quantity controls.
- Added persistent cart summary.
- Implemented light and dark themes using Context API.
- Added localStorage persistence for cart and theme.
- Added React Router navigation using HashRouter.
- Implemented About and Not Found pages.

## 2026-12-28 — Testing

- Implemented 41 unit and integration tests using Vitest
  and React Testing Library.
- Implemented 13 Playwright end-to-end tests.
- Used mocked API responses for deterministic testing.
- Tested cart actions, selectors and price calculations.
- Tested theme switching and persistence.
- Tested navigation and cart restoration.
- Tested network errors and retry behavior.

### Verification results

- Unit and integration tests: 41 passed.
- Playwright E2E tests: 13 passed.
- Production build: passed.
- AI coaching harness verification: passed.

## 2026-12-28 — Deployment

- Deployed the production build to Netlify.
- Verified product loading, cart quantity updates,
  navigation and persistence after page reload.

Deployment:
https://sensational-frangollo-aaef31.netlify.app/

### AI assistance

AI assisted with architecture explanations, implementation
code, test generation, debugging and deployment verification.
The implementation and architectural decisions will be
discussed during the mentor review session.
