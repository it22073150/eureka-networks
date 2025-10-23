import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUserRole } from './redux/features/authSlice';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ProtectedRoute from './components/routes/ProtectedRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminTickets from './pages/admin/AdminTickets';
import AdminAgents from './pages/admin/AdminAgents';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import TicketDetails from './pages/admin/TicketDetails';
import AgentDashboard from './pages/agent/AgentDashboard';
import MyTickets from './pages/agent/MyTickets';
import AgentTicketDetails from './pages/agent/AgentTicketDetails';
import ClientDashboard from './pages/client/ClientDashboard';
import ClientReports from './pages/client/Reports';
import NewServiceRequest from './pages/client/NewServiceRequest';
import TicketStatus from './pages/client/TicketStatus';
import TicketCompleted from './pages/client/TicketCompleted';
import Tickets from './pages/client/Tickets';
import SubmitFeedback from './pages/client/SubmitFeedback';
import UnauthorizedPage from './pages/UnauthorizedPage';

export default function App() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const userRole = useSelector(selectUserRole);

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';

    switch (userRole) {
      case 'admin':
        return '/admin/dashboard';
      case 'agent':
        return '/agent/dashboard';
      case 'client':
        return '/client/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Default Route */}
        <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />

        {/* Protected Routes - Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tickets"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tickets/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <TicketDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/agents"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAgents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/feedback"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Agent */}
        <Route
          path="/agent/dashboard"
          element={
            <ProtectedRoute allowedRoles={['agent']}>
              <AgentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent/my-tickets"
          element={
            <ProtectedRoute allowedRoles={['agent']}>
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent/tickets/:id"
          element={
            <ProtectedRoute allowedRoles={['agent']}>
              <AgentTicketDetails />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Client */}
        <Route
          path="/client/dashboard"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/new-request"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <NewServiceRequest />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/tickets/:id"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <TicketStatus />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/tickets/:id/completed"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <TicketCompleted />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/tickets/:id/feedback"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <SubmitFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/tickets"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <Tickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/reports"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientReports />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </Router>
  );
}