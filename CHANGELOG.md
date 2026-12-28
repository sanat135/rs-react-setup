# Decision log — Mini-shop (Task 3)

# Decision log — Mini-shop (Task 3)

## 2026-12-28 — Initial architecture planning

### 1. State management

- Options considered: Redux Toolkit and Zustand.
- Decision: Redux Toolkit.
- Related technology for Task 4: RTK Query.
- Justification: Pending personal explanation.

### 2. Product data source

- Options considered: FakeStore API and local JSON.
- Decision: FakeStore API.
- Justification: Pending personal explanation.

### 3. Store structure

- Decision: Separate products and cart slices.
- Cart items contain product IDs and quantities.
- Product information is stored separately.
- Total price and item count will be derived using selectors.
- Justification: Pending personal explanation.

### 4. Cart persistence

- Options considered: Store subscription and custom React hook.
- Decision: Custom hook with localStorage.
- Justification: Pending personal explanation.

### 5. Navigation

- Options considered: React Router, TanStack Router and no router.
- Decision: React Router.
- Justification: Pending personal explanation.

### 6. Theme management

- Theme will be implemented using React Context API.
- Cart and products will be managed through Redux Toolkit.
- Context-vs-store rationale: Pending personal explanation.

### 7. Testing strategy

- Unit tests: Vitest and React Testing Library.
- End-to-end tests: Playwright.
- Decision: Inline selectors.
- Planned scenarios:
  - Adding products to the cart.
  - Changing product quantities.
  - Removing products.
  - Cart persistence across navigation.
  - Cart persistence after page reload.
  - Switching between light and dark themes.
- Justification: Pending personal explanation.

### 8. UI design

- Project name: NOVA STORE.
- Responsive product catalog.
- Light and dark themes.
- Purple accent colors.
- Shopping cart with quantity controls and order summary.

### AI assistance

AI assisted with comparing architectural options, explaining
technical concepts and planning the implementation.

### TODO

- Complete personal architectural justifications.
- Implement Redux store.
- Implement product catalog and cart.
- Implement theme management.
- Add unit and end-to-end tests.
- Deploy the application.
