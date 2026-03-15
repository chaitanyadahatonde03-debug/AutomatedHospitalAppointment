import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doctorDashboardAPI, appointmentAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiCalendar, FiClock, FiUsers, FiCheckCircle, FiAlertCircle, FiUser } from 'react-icons/fi';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [todayAppts, setTodayAppts] = useState([]);
  const [allAppts, setAllAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [todayRes, allRes] = await Promise.all([
        doctorDashboardAPI.getTodayAppointments(),
        doctorDashboardAPI.getAppointments(),
      ]);
      setTodayAppts(todayRes.data.data || []);
      setAllAppts(allRes.data.data || []);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      await appointmentAPI.updateStatus({ appointmentId, status });
      loadData();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      PENDING: 'badge-warning', CONFIRMED: 'badge-info', IN_PROGRESS: 'badge-purple',
      COMPLETED: 'badge-success', CANCELLED: 'badge-danger'
    };
    return <span className={badges[status] || 'badge-info'}>{status}</span>;
  };

  const confirmed = todayAppts.filter(a => a.status === 'CONFIRMED').length;
  const completed = allAppts.filter(a => a.status === 'COMPLETED').length;
  const pending = todayAppts.filter(a => a.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Doctor Dashboard — <span className="text-gradient">Dr. {user?.firstName}</span>
          </h1>
          <p className="text-gray-500 mt-2">Manage your appointments and patients</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: FiCalendar, label: 'Today\'s Appointments', value: todayAppts.length, color: 'from-blue-500 to-blue-600' },
            { icon: FiCheckCircle, label: 'Confirmed Today', value: confirmed, color: 'from-green-500 to-emerald-600' },
            { icon: FiAlertCircle, label: 'Pending', value: pending, color: 'from-yellow-500 to-yellow-600' },
            { icon: FiUsers, label: 'Total Completed', value: completed, color: 'from-purple-500 to-purple-600' },
          ].map((stat, i) => (
            <div key={i} className="stat-card animate-slide-up" style={{animationDelay:`${i*100}ms`}}>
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

        {/* Today's Schedule */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Today's Schedule</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
          ) : todayAppts.length === 0 ? (
            <div className="text-center py-12">
              <FiCalendar className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500 font-medium">No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-4">
              {todayAppts.map(appt => (
                <div key={appt.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-primary-50 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                    <FiUser className="text-primary-600" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{appt.patientName}</p>
                    <p className="text-sm text-gray-500">Queue #{appt.queueNumber} • {appt.type}</p>
                  </div>
                  <div className="text-right mr-4">
                    <p className="text-sm font-medium text-gray-900">{appt.startTime} - {appt.endTime}</p>
                    <p className="text-xs text-gray-500">{appt.reason || 'General consultation'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(appt.status)}
                    {appt.status === 'CONFIRMED' && (
                      <button onClick={() => handleStatusUpdate(appt.id, 'IN_PROGRESS')}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-200 transition-colors">
                        Start
                      </button>
                    )}
                    {appt.status === 'IN_PROGRESS' && (
                      <button onClick={() => handleStatusUpdate(appt.id, 'COMPLETED')}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-semibold hover:bg-green-200 transition-colors">
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
