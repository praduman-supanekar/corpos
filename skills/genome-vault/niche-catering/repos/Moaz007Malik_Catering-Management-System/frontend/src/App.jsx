import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import { fetchConfig } from './store/configSlice';
import { fetchPermissions } from './store/authSlice';
import { fetchNotifications } from './store/notificationSlice';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import MealCountPage from './pages/MealCountPage';
import WastePage from './pages/WastePage';
import NutritionPage from './pages/NutritionPage';
import DeliveryPage from './pages/DeliveryPage';
import MenusPage from './pages/MenusPage';
import SurveysPage from './pages/SurveysPage';
import StationsPage from './pages/StationsPage';
import QRPickupPage from './pages/QRPickupPage';
import QRMenuPage from './pages/QRMenuPage';
import AllergyPage from './pages/AllergyPage';
import LoungePage from './pages/LoungePage';
import AnalyticsPage from './pages/AnalyticsPage';
import NotificationsPage from './pages/NotificationsPage';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import AuditLogsPage from './pages/AuditLogsPage';

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const dispatch = useDispatch();
  const { token } = useAuth();

  useEffect(() => {
    dispatch(fetchConfig());
    if (token) {
      dispatch(fetchPermissions());
      dispatch(fetchNotifications());
    }
  }, [dispatch, token]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/*" element={
        <PrivateRoute>
          <Layout>
            <Routes>
              <Route index element={<DashboardPage />} />
              <Route path="meal-count" element={<MealCountPage />} />
              <Route path="waste" element={<WastePage />} />
              <Route path="nutrition" element={<NutritionPage />} />
              <Route path="delivery" element={<DeliveryPage />} />
              <Route path="delivery/track/:id" element={<DeliveryPage />} />
              <Route path="menus" element={<MenusPage />} />
              <Route path="surveys" element={<SurveysPage />} />
              <Route path="stations" element={<StationsPage />} />
              <Route path="qr-pickup" element={<QRPickupPage />} />
              <Route path="qr-menu" element={<QRMenuPage />} />
              <Route path="allergy" element={<AllergyPage />} />
              <Route path="lounge" element={<LoungePage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Routes>
          </Layout>
        </PrivateRoute>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" />
      </BrowserRouter>
    </Provider>
  );
}
