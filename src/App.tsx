import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { MainLayout } from './layouts/MainLayout';
import { LandingPage } from './pages/LandingPage';

// Lazy-load secondary public routes and dashboards to reduce initial bundle size
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const BusinessBuyerPage = lazy(() =>
  import('./pages/BusinessBuyerPage').then((m) => ({ default: m.BusinessBuyerPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const ForFarmersPage = lazy(() =>
  import('./pages/ForFarmersPage').then((m) => ({ default: m.ForFarmersPage }))
);
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const MarketplacePage = lazy(() =>
  import('./pages/MarketplacePage').then((m) => ({ default: m.MarketplacePage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const BusinessLoginPage = lazy(() =>
  import('./pages/auth/BusinessLoginPage').then((m) => ({ default: m.BusinessLoginPage }))
);
const CustomerLoginPage = lazy(() =>
  import('./pages/auth/CustomerLoginPage').then((m) => ({ default: m.CustomerLoginPage }))
);
const FarmerLoginPage = lazy(() =>
  import('./pages/auth/FarmerLoginPage').then((m) => ({ default: m.FarmerLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/dashboards/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const BusinessDashboardPage = lazy(() =>
  import('./pages/dashboards/BusinessDashboardPage').then((m) => ({
    default: m.BusinessDashboardPage,
  }))
);
const CustomerDashboardPage = lazy(() =>
  import('./pages/dashboards/CustomerDashboardPage').then((m) => ({
    default: m.CustomerDashboardPage,
  }))
);
const FarmerDashboardPage = lazy(() =>
  import('./pages/dashboards/FarmerDashboardPage').then((m) => ({
    default: m.FarmerDashboardPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-[55vh] flex-col items-center justify-center bg-[#FAF9F6] px-4 text-[#1A1D1A] dark:bg-[#111512] dark:text-[#F3F1EB]"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
      <p className="mt-3 text-sm text-[#545B54] dark:text-[#A8B0A8]">Loading page...</p>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  {/* Public & Marketplace Experience */}
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/marketplace" element={<MarketplacePage />} />
                    <Route path="/marketplace/:slug" element={<ProductDetailPage />} />
                    <Route path="/for-farmers" element={<ForFarmersPage />} />
                    <Route path="/for-businesses" element={<BusinessBuyerPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/login/farmer" element={<FarmerLoginPage />} />
                    <Route path="/login/customer" element={<CustomerLoginPage />} />
                    <Route path="/login/business" element={<BusinessLoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute allowedRoles={['CUSTOMER', 'BUSINESS']}>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Role-Protected Dashboards (Frontend Guard + Backend RBAC) */}
                  <Route
                    path="/dashboard/farmer"
                    element={
                      <ProtectedRoute requiredRole="FARMER">
                        <FarmerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/customer"
                    element={
                      <ProtectedRoute requiredRole="CUSTOMER">
                        <CustomerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/business"
                    element={
                      <ProtectedRoute requiredRole="BUSINESS">
                        <BusinessDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/admin"
                    element={
                      <ProtectedRoute requiredRole="ADMIN">
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
