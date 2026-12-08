import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { ContentProvider } from './context/ContentContext.jsx';
import MainLayout from './layouts/MainLayout.jsx';

const HomePage = lazy(() => import('./pages/Home/HomePage.jsx'));
const ShopPage = lazy(() => import('./pages/Shop/ShopPage.jsx'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetails/ProductDetailsPage.jsx'));
const CustomizePage = lazy(() => import('./pages/Customize/CustomizePage.jsx'));
const PrintingPage = lazy(() => import('./pages/Printing/PrintingPage.jsx'));
const AboutPage = lazy(() => import('./pages/About/AboutPage.jsx'));
const ContactPage = lazy(() => import('./pages/Contact/ContactPage.jsx'));
const CartPage = lazy(() => import('./pages/Cart/CartPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/Checkout/CheckoutPage.jsx'));
const AccountPage = lazy(() => import('./pages/Account/AccountPage.jsx'));
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard.jsx'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-xs uppercase tracking-[0.25em] text-[#A7A19A]">
      Loading AURA FIT...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ContentProvider>
          <CartProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:slug" element={<ProductDetailsPage />} />
                  <Route path="/customize" element={<CustomizePage />} />
                  <Route path="/printing" element={<PrintingPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/account" element={<AccountPage />} />
                </Route>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </CartProvider>
        </ContentProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
