import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { HashRouter, Route, Routes } from 'react-router';
import { Header } from './components/Header';
import { CartSummary } from './components/CartSummary';
import { ThemeProvider } from './context/ThemeContext';
import { useCartStorage } from './hooks/useCartStorage';
import { useAppDispatch } from './hooks/useStore';
import { fetchProducts } from './store/productsSlice';
import { HomePage } from './pages/HomePage';
import { CartPage } from './pages/CartPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import './styles.css';

function Shop() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <>
      <Header />

      <main className="container main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <CartSummary />
    </>
  );
}

export function App() {
  const appStore = useCartStorage();

  return (
    <Provider store={appStore}>
      <ThemeProvider>
        <HashRouter>
          <Shop />
        </HashRouter>
      </ThemeProvider>
    </Provider>
  );
}
