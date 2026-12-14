import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FirebaseStoreProvider, useStore } from './context/FirebaseStoreContext';
import SiteLayout from './layouts/SiteLayout';
import Home from './pages/Home';
import Collection from './pages/Collection';
import Product from './pages/Product';
import Bag from './pages/Bag';
import Account from './pages/Account';
import ForgotPassword from './pages/ForgotPassword';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import About from './pages/About';
import Sale from './pages/Sale';
import Contact from './pages/Contact';
import StorePolicy from './pages/StorePolicy';
import Reviews from './pages/Reviews';
import ShoeCare from './pages/ShoeCare';
import SizeGuide from './pages/SizeGuide';
import Craftsmanship from './pages/Craftsmanship';
const AdminLogin = lazy(() => import('./admin/AdminLogin.jsx'));
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const Dashboard = lazy(() => import('./admin/Dashboard.jsx'));
const ProductsAdmin = lazy(() => import('./admin/ProductsAdmin.jsx'));
const OrdersAdmin = lazy(() => import('./admin/OrdersAdmin.jsx'));
const CustomersAdmin = lazy(() => import('./admin/CustomersAdmin.jsx'));
const CouponsAdmin = lazy(() => import('./admin/CouponsAdmin.jsx'));
const MessagesAdmin = lazy(() => import('./admin/MessagesAdmin.jsx'));
const ReviewsAdmin = lazy(() => import('./admin/ReviewsAdmin.jsx'));
const SiteContentAdmin = lazy(() => import('./admin/SiteContentAdmin.jsx'));
import './styles/main.css';

function NotFound() {
  return (
    <main className="not-found-page">
      <span className="eyebrow">GUL MUHAMMAD SHOEMAKERS</span>
      <p className="not-found-code">404</p>
      <h1>This page has wandered off.</h1>
      <p>The page you are looking for may have moved or no longer exists.</p>
      <a className="btn btn-dark" href="/">
        Return to the storefront ↗
      </a>
    </main>
  );
}

function AdminGuard({ children }) {
  const { adminSession } = useStore();
  React.useEffect(() => {
    let tag = document.querySelector('meta[name="robots"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'robots';
      document.head.appendChild(tag);
    }
    tag.content = 'noindex, nofollow';
    return () => {
      if (tag) tag.remove();
    };
  }, []);
  return adminSession?.role === 'admin' ? children : <Navigate to="/admin/login" replace />;
}

function ToastHost() {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    const show = event => {
      setToast(event.detail);
      window.clearTimeout(show.timer);
      show.timer = window.setTimeout(() => setToast(null), 3600);
    };
    window.addEventListener('gm:toast', show);
    return () => window.removeEventListener('gm:toast', show);
  }, []);
  return toast ? (
    <div className={`gm-toast gm-toast-${toast.type}`} role="status" aria-live="polite">
      {toast.message}
      <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
        ×
      </button>
    </div>
  ) : null;
}

function StoreRoutes() {
  return (
    <>
      <ToastHost />
      <Suspense
        fallback={
          <div className="wrap" role="status" aria-live="polite">
            Loading…
          </div>
        }
      >
        <Routes>
          <Route
            path="/"
            element={
              <SiteLayout>
                <Home />
              </SiteLayout>
            }
          />
          <Route
            path="/collections/:department"
            element={
              <SiteLayout>
                <Collection />
              </SiteLayout>
            }
          />
          <Route
            path="/product/:id"
            element={
              <SiteLayout>
                <Product />
              </SiteLayout>
            }
          />
          <Route
            path="/bag"
            element={
              <SiteLayout>
                <Bag />
              </SiteLayout>
            }
          />
          <Route
            path="/account"
            element={
              <SiteLayout>
                <Account />
              </SiteLayout>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <SiteLayout>
                <ForgotPassword />
              </SiteLayout>
            }
          />
          <Route
            path="/checkout"
            element={
              <SiteLayout>
                <Checkout />
              </SiteLayout>
            }
          />
          <Route
            path="/order-confirmation/:id"
            element={
              <SiteLayout>
                <Confirmation />
              </SiteLayout>
            }
          />
          <Route
            path="/about"
            element={
              <SiteLayout>
                <About />
              </SiteLayout>
            }
          />
          <Route
            path="/sale"
            element={
              <SiteLayout>
                <Sale />
              </SiteLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <SiteLayout>
                <Contact />
              </SiteLayout>
            }
          />
          <Route
            path="/delivery"
            element={
              <SiteLayout>
                <StorePolicy type="delivery" />
              </SiteLayout>
            }
          />
          <Route
            path="/returns"
            element={
              <SiteLayout>
                <StorePolicy type="returns" />
              </SiteLayout>
            }
          />
          <Route
            path="/policies"
            element={
              <SiteLayout>
                <StorePolicy />
              </SiteLayout>
            }
          />
          <Route
            path="/reviews"
            element={
              <SiteLayout>
                <Reviews />
              </SiteLayout>
            }
          />
          <Route
            path="/craft"
            element={
              <SiteLayout>
                <Craftsmanship />
              </SiteLayout>
            }
          />
          <Route
            path="/journal"
            element={
              <SiteLayout>
                <About />
              </SiteLayout>
            }
          />
          <Route
            path="/care"
            element={
              <SiteLayout>
                <ShoeCare />
              </SiteLayout>
            }
          />
          <Route
            path="/size-guide"
            element={
              <SiteLayout>
                <SizeGuide />
              </SiteLayout>
            }
          />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ProductsAdmin />} />
            <Route path="orders" element={<OrdersAdmin />} />
            <Route path="customers" element={<CustomersAdmin />} />
            <Route path="coupons" element={<CouponsAdmin />} />
            <Route path="messages" element={<MessagesAdmin />} />
            <Route path="reviews" element={<ReviewsAdmin />} />
            <Route path="website" element={<SiteContentAdmin />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FirebaseStoreProvider>
      <BrowserRouter>
        <StoreRoutes />
      </BrowserRouter>
    </FirebaseStoreProvider>
  </React.StrictMode>,
);