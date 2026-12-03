import React, { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { ToastProvider } from './contexts/ToastContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ToastContainer from './components/ui/ToastContainer';
import { PageLoader } from './components/ui/Skeleton';
import { useAuth } from './contexts/AuthContext';

// Lazy page imports (static imports for reliability)
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import OrdersPage from './pages/OrdersPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AddressesPage from './pages/AddressesPage';
import AdminPage from './pages/AdminPage';
import AdminAuthPage from './pages/AdminAuthPage';
import StaticPage from './pages/StaticPage';

type PageName =
  | 'home' | 'shop' | 'product' | 'cart' | 'wishlist'
  | 'checkout' | 'order-success' | 'orders' | 'order-tracking'
  | 'login' | 'register' | 'forgot'
  | 'profile' | 'addresses'
  | 'admin' | 'admin-login'
  | 'faq' | 'return-policy' | 'shipping-policy' | 'privacy-policy' | 'terms' | 'contact';

const staticPages: PageName[] = ['faq', 'return-policy', 'shipping-policy', 'privacy-policy', 'terms', 'contact'];
const noLayoutPages: PageName[] = ['login', 'register', 'forgot', 'admin-login'];

function AppContent() {
  const { loading } = useAuth();
  const [page, setPage] = useState<PageName>('home');
  const [pageParams, setPageParams] = useState<Record<string, string>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const navigate = (newPage: string, params: Record<string, string> = {}) => {
    setPage(newPage as PageName);
    setPageParams(params);
  };

  if (loading) return <PageLoader />;

  const isAuthPage = noLayoutPages.includes(page);

  const renderPage = () => {
    switch (page) {
      case 'home': return <HomePage onNavigate={navigate} />;
      case 'shop': return <ShopPage onNavigate={navigate} params={pageParams} />;
      case 'product': return <ProductDetailPage onNavigate={navigate} params={pageParams} />;
      case 'cart': return <CartPage onNavigate={navigate} />;
      case 'wishlist': return <WishlistPage onNavigate={navigate} />;
      case 'checkout': return <CheckoutPage onNavigate={navigate} />;
      case 'order-success': return <OrderSuccessPage onNavigate={navigate} params={pageParams} />;
      case 'orders': return <OrdersPage onNavigate={navigate} />;
      case 'order-tracking': return <OrderTrackingPage onNavigate={navigate} params={pageParams} />;
      case 'login': return <AuthPage onNavigate={navigate} mode="login" />;
      case 'register': return <AuthPage onNavigate={navigate} mode="register" />;
      case 'forgot': return <AuthPage onNavigate={navigate} mode="forgot" />;
      case 'profile': return <ProfilePage onNavigate={navigate} />;
      case 'addresses': return <AddressesPage onNavigate={navigate} />;
      case 'admin': return <AdminPage onNavigate={navigate} />;
      case 'admin-login': return <AdminAuthPage onNavigate={navigate} />;
      default:
        if (staticPages.includes(page)) {
          return <StaticPage page={page} onNavigate={navigate} />;
        }
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-poppins">
      {!isAuthPage && <Navbar onNavigate={navigate} currentPage={page} />}
      <main className="flex-1">
        {renderPage()}
      </main>
      {!isAuthPage && <Footer onNavigate={navigate} />}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
