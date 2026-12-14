
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import Categories from './pages/Categories';
import Bookings from './pages/Bookings';
import Messages from './pages/Messages';
import Dashboard from './pages/Dashboard';
import ProfessionalProfile from './pages/ProfessionalProfile';
import ServiceDetail from './pages/ServiceDetail';
import About from './pages/About';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Services from './pages/dashboard/Services';
import Projects from './pages/dashboard/Projects';
import ProjectForm from './pages/dashboard/ProjectForm';
import Team from './pages/dashboard/Team';
import Billing from './pages/dashboard/Billing';
import ComingSoon from './pages/ComingSoon';
import ServicesNew from './pages/ServicesNew';
import Availability from './pages/dashboard/Availability';
import AdminUsers from './pages/admin/Users';
import AdminVerifications from './pages/admin/Verifications';
import AdminReports from './pages/admin/Reports';
import AdminAnalytics from './pages/admin/Analytics';

// Protected route wrapper
function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, initializing } = useAuth();

  if (loading || initializing) {
    return (
      <main className="pt-28 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent animate-spin">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path
                d="M12 2a10 10 0 0 1 10 10"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="text-muted">Loading...</p>
        </div>
      </main>
    );
  }
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: window.location.pathname }}
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// Public route wrapper
function PublicRoute({ children }) {
  const { user, loading, initializing } = useAuth();

  if (loading || initializing) {
    return (
      <main className="pt-28 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent animate-spin">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path
                d="M12 2a10 10 0 0 1 10 10"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="text-muted">Loading...</p>
        </div>
      </main>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />

        {/* Public routes - redirect if logged in */}
        <Route
          path="login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Protected routes */}
        <Route
          path="explore"
          element={
            <ProtectedRoute>
              <Explore />
            </ProtectedRoute>
          }
        />

        <Route
          path="categories"
          element={
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          }
        />

        <Route
          path="bookings"
          element={
            <ProtectedRoute>
              <Bookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="messages"
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="services/:id"
          element={
            <ProtectedRoute>
              <ServiceDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="professionals/:id"
          element={
            <ProtectedRoute>
              <ProfessionalProfile />
            </ProtectedRoute>
          }
        />

        {/* Dashboard sub-routes */}
        <Route
          path="dashboard/services"
          element={
            <ProtectedRoute allowedRoles={['professional']}>
              <Services />
            </ProtectedRoute>
          }
        />

        {/* Updated profile route */}
        <Route
          path="dashboard/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/projects"
          element={
            <ProtectedRoute allowedRoles={['business']}>
              <Projects />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/projects/new"
          element={
            <ProtectedRoute allowedRoles={['business']}>
              <ProjectForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/projects/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['business']}>
              <ProjectForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/projects/:id"
          element={
            <ProtectedRoute allowedRoles={['business']}>
              <ProjectForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/team"
          element={
            <ProtectedRoute allowedRoles={['business']}>
              <Team />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/billing"
          element={
            <ProtectedRoute allowedRoles={['business']}>
              <Billing />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/services/new"
          element={
            <ProtectedRoute allowedRoles={['professional']}>
              <ServicesNew />
            </ProtectedRoute>
          }
        />

        <Route
          path="dashboard/availability"
          element={
            <ProtectedRoute allowedRoles={['professional']}>
              <Availability />
            </ProtectedRoute>
          }
        />

        {/* Profile and favorites */}
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="favorites"
          element={
            <ProtectedRoute>
              <Favorites />
            </ProtectedRoute>
          }
        />

        {/* Public information pages */}
        <Route path="about" element={<About />} />
        <Route path="terms" element={<ComingSoon />} />
        <Route path="privacy" element={<ComingSoon />} />

        {/* Admin routes */}
        <Route
          path="admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path="admin/verifications"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminVerifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="admin/reports"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminReports />
            </ProtectedRoute>
          }
        />

        <Route
          path="admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
