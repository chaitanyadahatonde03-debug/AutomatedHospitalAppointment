import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DoctorProfilePage from './pages/DoctorProfilePage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import AppointmentHistoryPage from './pages/AppointmentHistoryPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/doctors/:id" element={<DoctorProfilePage />} />

          {/* Protected Patient Routes */}
          <Route path="/patient/dashboard" element={
            <ProtectedRoute roles={['PATIENT']}><PatientDashboard /></ProtectedRoute>
          } />
          <Route path="/book-appointment" element={
            <ProtectedRoute roles={['PATIENT']}><BookAppointmentPage /></ProtectedRoute>
          } />
          <Route path="/appointments/history" element={
            <ProtectedRoute roles={['PATIENT']}><AppointmentHistoryPage /></ProtectedRoute>
          } />

          {/* Protected Doctor Routes */}
          <Route path="/doctor/dashboard" element={
            <ProtectedRoute roles={['DOCTOR']}><DoctorDashboard /></ProtectedRoute>
          } />

          {/* Protected Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/analytics" element={
            <ProtectedRoute roles={['ADMIN']}><AnalyticsDashboard /></ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
