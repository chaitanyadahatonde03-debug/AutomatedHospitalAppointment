import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiUser, FiLogOut, FiCalendar, FiHome } from 'react-icons/fi';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isAuthenticated, getRedirectPath } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-shadow">
              <span className="text-white text-lg font-bold">H+</span>
            </div>
            <span className="text-xl font-bold text-gradient hidden sm:block">SmartHospital</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-primary-600 font-medium transition-colors flex items-center gap-1">
              <FiHome size={16}/> Home
            </Link>
            <Link to="/book-appointment" className="text-gray-600 hover:text-primary-600 font-medium transition-colors flex items-center gap-1">
              <FiCalendar size={16}/> Book Appointment
            </Link>

            {isAuthenticated() ? (
              <div className="flex items-center gap-4">
                <Link to={getRedirectPath()} className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <FiUser className="text-primary-600" size={16} />
                  </div>
                  <span className="font-medium">{user?.firstName}</span>
                  <span className="badge-info text-xs">{user?.role}</span>
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors">
                  <FiLogOut size={16}/> Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Register</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
            {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-slide-up">
            <div className="flex flex-col gap-2">
              <Link to="/" className="sidebar-link" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <Link to="/book-appointment" className="sidebar-link" onClick={() => setMobileMenuOpen(false)}>Book Appointment</Link>
              {isAuthenticated() ? (
                <>
                  <Link to={getRedirectPath()} className="sidebar-link" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
                  <button onClick={handleLogout} className="sidebar-link text-red-500">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="sidebar-link" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="sidebar-link" onClick={() => setMobileMenuOpen(false)}>Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
