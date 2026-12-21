import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <div className="app">
      <header className="header">
        <h1>Character Catalog</h1>

        <nav className="navigation">
          <NavLink to="/?page=1" end>
            Characters
          </NavLink>

          <NavLink to="/about">About</NavLink>
        </nav>
      </header>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
