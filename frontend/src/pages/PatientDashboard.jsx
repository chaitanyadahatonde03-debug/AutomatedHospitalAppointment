import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appointmentAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiCalendar, FiClock, FiUser, FiActivity, FiSearch, FiArrowRight } from 'react-icons/fi';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const { data } = await appointmentAPI.getHistory();
      setAppointments(data.data || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const upcomingAppointments = appointments.filter(a =>
    ['PENDING', 'CONFIRMED'].includes(a.status) && new Date(a.appointmentDate) >= new Date()
  );

  const completedCount = appointments.filter(a => a.status === 'COMPLETED').length;

  const getStatusBadge = (status) => {
    const badges = {
      PENDING: 'badge-warning', CONFIRMED: 'badge-info', IN_PROGRESS: 'badge-purple',
      COMPLETED: 'badge-success', CANCELLED: 'badge-danger', NO_SHOW: 'badge-danger'
    };
    return <span className={badges[status] || 'badge-info'}>{status}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
        {/* Welcome Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, <span className="text-gradient">{user?.firstName}!</span>
          </h1>
          <p className="text-gray-500 mt-2">Here's your health dashboard overview</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: FiCalendar, label: 'Upcoming', value: upcomingAppointments.length, color: 'from-blue-500 to-blue-600' },
            { icon: FiActivity, label: 'Completed', value: completedCount, color: 'from-green-500 to-emerald-600' },
            { icon: FiClock, label: 'Total Visits', value: appointments.length, color: 'from-purple-500 to-purple-600' },
            { icon: FiUser, label: 'Active Status', value: 'Healthy', color: 'from-orange-500 to-orange-600' },
          ].map((stat, i) => (
            <div key={i} className="stat-card animate-slide-up" style={{animationDelay: `${i * 100}ms`}}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="text-white" size={22} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link to="/book-appointment" className="glass-card p-6 card-hover group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <FiCalendar className="text-white" size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Book Appointment</h3>
              <p className="text-sm text-gray-500">Find a doctor & book now</p>
            </div>
            <FiArrowRight className="ml-auto text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link to="/appointments/history" className="glass-card p-6 card-hover group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <FiClock className="text-white" size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Appointment History</h3>
              <p className="text-sm text-gray-500">View past appointments</p>
            </div>
            <FiArrowRight className="ml-auto text-gray-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link to="/book-appointment" className="glass-card p-6 card-hover group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <FiSearch className="text-white" size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">AI Symptom Checker</h3>
              <p className="text-sm text-gray-500">Get doctor recommendations</p>
            </div>
            <FiArrowRight className="ml-auto text-gray-400 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* Upcoming Appointments */}
        <div className="glass-card p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Upcoming Appointments</h2>
            <Link to="/appointments/history" className="text-primary-600 font-medium text-sm hover:text-primary-700 flex items-center gap-1">
              View All <FiArrowRight size={14}/>
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
          ) : upcomingAppointments.length === 0 ? (
            <div className="text-center py-12">
              <FiCalendar className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500 font-medium">No upcoming appointments</p>
              <Link to="/book-appointment" className="btn-primary mt-4 inline-flex items-center gap-2">
                Book Now <FiArrowRight />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.slice(0, 5).map(appt => (
                <div key={appt.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-primary-50 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                    <FiCalendar className="text-primary-600" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{appt.doctorName}</p>
                    <p className="text-sm text-gray-500">{appt.specialization}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{appt.appointmentDate}</p>
                    <p className="text-xs text-gray-500">{appt.startTime} - {appt.endTime}</p>
                  </div>
                  {getStatusBadge(appt.status)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
