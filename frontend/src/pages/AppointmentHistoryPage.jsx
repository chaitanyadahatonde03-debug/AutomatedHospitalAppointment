import { useState, useEffect } from 'react';
import { appointmentAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiCalendar, FiClock, FiXCircle } from 'react-icons/fi';

export default function AppointmentHistoryPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    appointmentAPI.getHistory()
      .then(({data}) => setAppointments(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel({ appointmentId: id, reason: 'Cancelled by patient' });
      setAppointments(prev => prev.map(a => a.id === id ? {...a, status:'CANCELLED'} : a));
    } catch (err) { alert(err.response?.data?.message || 'Cancel failed'); }
  };

  const filtered = filter === 'ALL' ? appointments : appointments.filter(a => a.status === filter);
  const statusBadge = (status) => {
    const cls = {PENDING:'badge-warning',CONFIRMED:'badge-info',IN_PROGRESS:'badge-purple',COMPLETED:'badge-success',CANCELLED:'badge-danger',NO_SHOW:'badge-danger'};
    return <span className={cls[status]||'badge-info'}>{status}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Appointment History</h1>
        <div className="flex flex-wrap gap-2 mb-6">
          {['ALL','PENDING','CONFIRMED','COMPLETED','CANCELLED'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter===f?'bg-primary-600 text-white shadow-lg':'bg-white text-gray-600 hover:bg-gray-100'}`}>{f}</button>
          ))}
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12"><FiCalendar className="mx-auto text-gray-300 mb-4" size={48}/><p className="text-gray-500">No appointments found</p></div>
        ) : (
          <div className="space-y-4">
            {filtered.map(appt => (
              <div key={appt.id} className="glass-card p-5 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center"><FiCalendar className="text-primary-600" size={20}/></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{appt.doctorName}</p>
                    <p className="text-sm text-gray-500">{appt.specialization} • {appt.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{appt.appointmentDate}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 justify-end"><FiClock size={12}/>{appt.startTime}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {statusBadge(appt.status)}
                    {['PENDING','CONFIRMED'].includes(appt.status) && (
                      <button onClick={()=>handleCancel(appt.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><FiXCircle size={18}/></button>
                    )}
                  </div>
                </div>
                {appt.reason && <p className="mt-3 text-sm text-gray-500 border-t border-gray-100 pt-3">Reason: {appt.reason}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
