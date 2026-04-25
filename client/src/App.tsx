import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import ChatbotWidget from './components/ChatbotWidget';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import VehiclesPage from './pages/VehiclesPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import BookingWizard from './pages/customer/BookingWizard';
import MyBookings from './pages/customer/MyBookings';
import BookingDetail from './pages/customer/BookingDetail';
import ProfilePage from './pages/customer/ProfilePage';
import NotificationsPage from './pages/customer/NotificationsPage';

// Staff Pages
import ActiveRentals from './pages/staff/ActiveRentals';
import VehiclePickup from './pages/staff/VehiclePickup';
import VehicleReturn from './pages/staff/VehicleReturn';
import CustomerLookup from './pages/staff/CustomerLookup';
import DamageReports from './pages/staff/DamageReports';
import FleetSchedule from './pages/staff/FleetSchedule';

// Manager Pages
import FleetDashboard from './pages/manager/FleetDashboard';
import BookingManagement from './pages/manager/BookingManagement';
import MaintenanceScheduler from './pages/manager/MaintenanceScheduler';
import StaffManagement from './pages/manager/StaffManagement';
import BranchRevenue from './pages/manager/BranchRevenue';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import BranchManagement from './pages/admin/BranchManagement';
import VehicleManagement from './pages/admin/VehicleManagement';
import UserManagement from './pages/admin/UserManagement';
import PromoManagement from './pages/admin/PromoManagement';
import SystemNotifications from './pages/admin/SystemNotifications';

// Protected route wrapper
function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1e2a4a',
            color: '#f1f5f9',
            border: '1px solid #2a3a5c',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Customer-only Routes */}
        <Route element={<ProtectedRoute roles={['customer']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/book/:vehicleId" element={<BookingWizard />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/my-bookings/:id" element={<BookingDetail />} />
        </Route>

        {/* Staff Routes */}
        <Route element={<ProtectedRoute roles={['staff', 'manager', 'superadmin']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="/staff/rentals" element={<ActiveRentals />} />
          <Route path="/staff/pickup/:bookingId" element={<VehiclePickup />} />
          <Route path="/staff/return/:bookingId" element={<VehicleReturn />} />
          <Route path="/staff/lookup" element={<CustomerLookup />} />
          <Route path="/staff/damage" element={<DamageReports />} />
          <Route path="/staff/schedule" element={<FleetSchedule />} />
        </Route>

        {/* Manager Routes */}
        <Route element={<ProtectedRoute roles={['manager', 'superadmin']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="/manager/fleet" element={<FleetDashboard />} />
          <Route path="/manager/bookings" element={<BookingManagement />} />
          <Route path="/manager/maintenance" element={<MaintenanceScheduler />} />
          <Route path="/manager/staff" element={<StaffManagement />} />
          <Route path="/manager/revenue" element={<BranchRevenue />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute roles={['superadmin']}><DashboardLayout /></ProtectedRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/branches" element={<BranchManagement />} />
          <Route path="/admin/vehicles" element={<VehicleManagement />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/promos" element={<PromoManagement />} />
          <Route path="/admin/notifications" element={<SystemNotifications />} />
        </Route>

        {/* Shared authenticated routes — ALL roles can access */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ChatbotWidget />
    </BrowserRouter>
  );
}

export default App;
