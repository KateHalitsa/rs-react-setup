import * as React from 'react';
import { Link, Outlet, createRootRoute } from '@tanstack/react-router';
import { useTheme } from '../context/ThemeContext';
import { CartSummary } from '../components/CartSummary';

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const { theme, toggleTheme } = useTheme();

  return (
    <React.Fragment>
      <header>
        <nav>
          <Link to="/">Catalog</Link>
          <Link to="/cart">Cart</Link>
        </nav>
        <button
          className="theme-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme}
        </button>
      </header>
      <CartSummary />
      <main>
        <Outlet />
      </main>
    </React.Fragment>
  );
}
