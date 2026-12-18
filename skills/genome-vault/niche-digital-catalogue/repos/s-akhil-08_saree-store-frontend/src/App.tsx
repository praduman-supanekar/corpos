import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { GuestLimitProvider } from './context/GuestLimitContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Footer from './components/Footer';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import NotFoundPage from './pages/NotFoundPage';

import Home from './pages/Home';
import Profile from './pages/Profile';
import { SpeedInsights } from '@vercel/speed-insights/react';

import AmbientBackground from './components/AmbientBackground';
const GuestLimitPopup = lazy(() => import('./components/GuestLimitPopup'));
const VideoConsultation = lazy(() => import('./components/VideoConsultation'));

const Products = lazy(() => import('./pages/Products'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const OtpVerification = lazy(() => import('./pages/OtpVerification'));

import { ProductDetailsSkeleton, ProductsPageSkeleton } from './components/Skeletons';

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <div className="flex-1 relative z-10">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={
          <Suspense fallback={<ProductsPageSkeleton />}>
            <Products />
          </Suspense>
        } />
        <Route path="/products/:categorySlug" element={
          <Suspense fallback={<ProductsPageSkeleton />}>
            <Products />
          </Suspense>
        } />
        <Route path="/product/:id" element={
          <Suspense fallback={<ProductDetailsSkeleton />}>
            <ProductDetails />
          </Suspense>
        } />
        <Route path="/wishlist" element={
          <Suspense fallback={<ProductsPageSkeleton />}>
            <Wishlist />
          </Suspense>
        } />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={
          <Suspense fallback={<div className="min-h-[500px]" />}>
            <Login />
          </Suspense>
        } />
        <Route path="/signup" element={
          <Suspense fallback={<div className="min-h-[500px]" />}>
            <Signup />
          </Suspense>
        } />
        <Route path="/verify-otp" element={
          <Suspense fallback={<div className="min-h-[500px]" />}>
            <OtpVerification />
          </Suspense>
        } />
        <Route path="*" element={<NotFoundPage forcedType="404" />} />
      </Routes>
    </div>
  );
}

function MainLayout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="flex flex-col min-h-screen relative z-10 overflow-x-hidden">
      {/* Background Ambient Glow & GradientWaves matching teja_QR */}
      <AmbientBackground />
      {!isOnline ? (
        <div className="flex-1 flex items-center justify-center min-h-screen">
          <NotFoundPage forcedType="offline" />
        </div>
      ) : (
        <>
          <Header />
          <AnimatedRoutes />
          <Footer />
        </>
      )}
    </div>
  );
}

const isLocalhost = typeof window !== 'undefined' && 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <GuestLimitProvider>
            <WishlistProvider>
              <Router>
                {!isLocalhost && <SpeedInsights scriptSrc="https://va.vercel-scripts.com/v1/speed-insights/script.js" />}
                <Suspense fallback={null}>
                  <GuestLimitPopup />
                  <VideoConsultation />
                </Suspense>
                <MainLayout />
              </Router>
            </WishlistProvider>
          </GuestLimitProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
