import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import DashboardLayout from './components/DashboardLayout';
import LandingPage from './pages/LandingPage';
import SalonDiscovery from './pages/SalonDiscovery';
import SalonDetail from './pages/SalonDetail';
import CommunityHub from './pages/CommunityHub';
import AIBeautyAssistant from './pages/AIBeautyAssistant';
import BookingFlow from './pages/BookingFlow';
import PaymentPage from './pages/PaymentPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerBookingsPage from './pages/CustomerBookingsPage';
import CustomerProfilePage from './pages/CustomerProfilePage';
import CustomerReviewsPage from './pages/CustomerReviewsPage';
import SalonOwnerDashboard from './pages/SalonOwnerDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import SalonSetup from './pages/SalonSetup';
import SalonServicesPage from './pages/SalonServicesPage';
import SalonStaffPage from './pages/SalonStaffPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminCategoriesPage from './pages/AdminCategoriesPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminSalonsPage from './pages/AdminSalonsPage';
import SalonProfilePage from './pages/SalonProfilePage';
import SalonBookingsPage from './pages/SalonBookingsPage';
import SalonReviewsPage from './pages/SalonReviewsPage';

function App() {
  return (
    <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* ── Public routes: shared Navbar + Footer ── */}
          <Route path="/" element={<Layout />}>
            <Route index element={<LandingPage />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="salons" element={<SalonDiscovery />} />
            <Route path="salons/:id" element={<SalonDetail />} />
            <Route path="salons/:id/book" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <BookingFlow />
              </ProtectedRoute>
            } />
            <Route path="payment/:bookingId" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <PaymentPage />
              </ProtectedRoute>
            } />
            <Route path="/payment-success" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <PaymentSuccessPage />
              </ProtectedRoute>
            } />
            <Route path="community" element={<CommunityHub />} />
            <Route path="assistant" element={<AIBeautyAssistant />} />
          </Route>

          {/* ── Dashboard routes: dedicated DashboardLayout, no public nav/footer ── */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['CUSTOMER', 'SALON_OWNER', 'ADMIN']}>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="customer" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            <Route path="customer/bookings" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="customer/reviews" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerReviewsPage />
              </ProtectedRoute>
            } />
            <Route path="customer/profile" element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerProfilePage />
              </ProtectedRoute>
            } />
            <Route path="owner" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonOwnerDashboard />
              </ProtectedRoute>
            } />
            <Route path="setup" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonSetup />
              </ProtectedRoute>
            } />
            <Route path="owner/services" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonServicesPage />
              </ProtectedRoute>
            } />
            <Route path="owner/staff" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonStaffPage />
              </ProtectedRoute>
            } />
            <Route path="owner/bookings" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="owner/reviews" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonReviewsPage />
              </ProtectedRoute>
            } />
            <Route path="owner/profile" element={
              <ProtectedRoute allowedRoles={['SALON_OWNER']}>
                <SalonProfilePage />
              </ProtectedRoute>
            } />
            <Route path="admin" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="admin/categories" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCategoriesPage />
              </ProtectedRoute>
            } />
            <Route path="admin/users" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminUsersPage />
              </ProtectedRoute>
            } />
            <Route path="admin/salons" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminSalonsPage />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
