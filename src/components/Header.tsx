import { Link, NavLink } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../hooks/useStore';
import { selectCartCount } from '../store/selectors';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const count = useAppSelector(selectCartCount);

  return (
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo">
          NOVA<span>.</span>
        </Link>

        <nav className="navigation">
          <NavLink to="/" end>
            Shop
          </NavLink>

          <NavLink to="/about">About</NavLink>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>

          <NavLink to="/cart" className="cart-link">
            Cart
            <span className="cart-badge">{count}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
