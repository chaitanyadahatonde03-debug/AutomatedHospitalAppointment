import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { doctorAPI, appointmentAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiSearch, FiStar, FiCalendar, FiClock, FiCheck } from 'react-icons/fi';

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [search, setSearch] = useState({ specialization: '', minRating: '', minExperience: '' });
  const [form, setForm] = useState({ appointmentDate: '', startTime: '', endTime: '', type: 'IN_PERSON', reason: '' });
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([doctorAPI.getAll(), doctorAPI.getSpecializations()])
      .then(([docRes, specRes]) => {
        setDoctors(docRes.data.data || []);
        setSpecializations(specRes.data.data || []);
        const preselect = searchParams.get('doctor');
        if (preselect) {
          const doc = (docRes.data.data || []).find(d => d.id === Number(preselect));
          if (doc) setSelectedDoctor(doc);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleSearch = () => {
    setLoading(true);
    doctorAPI.search(search)
      .then(({data}) => setDoctors(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    setBooking(true); setError('');
    try {
      const { data } = await appointmentAPI.book({ ...form, doctorId: selectedDoctor.id });
      setSuccess(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  if (success) return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 px-4 max-w-lg mx-auto py-20">
        <div className="glass-card p-8 text-center animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <FiCheck className="text-green-600" size={32}/>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Appointment Booked!</h2>
          <p className="text-gray-500 mb-4">Your appointment with {success.doctorName} is confirmed.</p>
          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 mb-6">
            <p className="text-sm"><strong>Date:</strong> {success.appointmentDate}</p>
            <p className="text-sm"><strong>Time:</strong> {success.startTime} - {success.endTime}</p>
            <p className="text-sm"><strong>Queue:</strong> #{success.queueNumber}</p>
            <p className="text-sm"><strong>Status:</strong> <span className="badge-success">{success.status}</span></p>
          </div>
          {success.qrCode && <img src={success.qrCode} alt="QR Check-in" className="mx-auto mb-4 w-48 h-48 rounded-xl"/>}
          <button onClick={() => navigate('/patient/dashboard')} className="btn-primary">Go to Dashboard</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Book an Appointment</h1>

        {/* Search */}
        <div className="glass-card p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select className="input-field" value={search.specialization} onChange={e=>setSearch({...search,specialization:e.target.value})}>
              <option value="">All Specializations</option>
              {specializations.map(s=><option key={s} value={s}>{s}</option>)}
            </select>
            <input type="number" placeholder="Min Rating" className="input-field" value={search.minRating} onChange={e=>setSearch({...search,minRating:e.target.value})}/>
            <input type="number" placeholder="Min Experience (yrs)" className="input-field" value={search.minExperience} onChange={e=>setSearch({...search,minExperience:e.target.value})}/>
            <button onClick={handleSearch} className="btn-primary flex items-center justify-center gap-2"><FiSearch/>Search</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Doctor List */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div></div>
            ) : doctors.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No doctors found</div>
            ) : doctors.map(doc => (
              <div key={doc.id} onClick={() => setSelectedDoctor(doc)}
                className={`glass-card p-5 cursor-pointer transition-all ${selectedDoctor?.id===doc.id ? 'ring-2 ring-primary-500 shadow-neon' : 'card-hover'}`}>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-hospital-500 flex items-center justify-center text-white font-bold shadow-lg">
                    {doc.firstName?.[0]}{doc.lastName?.[0]}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{doc.firstName} {doc.lastName}</h3>
                    <p className="text-sm text-primary-600">{doc.specialization}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><FiStar className="text-yellow-500"/>{doc.rating||'—'}</span>
                      <span>{doc.experienceYears} yrs</span>
                      <span className="font-semibold text-gray-700">${doc.consultationFee}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><FiCalendar/> Book Slot</h3>
              {!selectedDoctor ? (
                <p className="text-gray-500 text-center py-8">Select a doctor to book</p>
              ) : (
                <form onSubmit={handleBook} className="space-y-4">
                  <div className="p-3 bg-primary-50 rounded-xl">
                    <p className="font-semibold text-primary-700">{selectedDoctor.firstName} {selectedDoctor.lastName}</p>
                    <p className="text-sm text-primary-600">{selectedDoctor.specialization}</p>
                  </div>
                  {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm">{error}</div>}
                  <input type="date" required className="input-field" value={form.appointmentDate} onChange={e=>setForm({...form,appointmentDate:e.target.value})}/>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="time" required className="input-field" placeholder="Start" value={form.startTime} onChange={e=>setForm({...form,startTime:e.target.value})}/>
                    <input type="time" required className="input-field" placeholder="End" value={form.endTime} onChange={e=>setForm({...form,endTime:e.target.value})}/>
                  </div>
                  <select className="input-field" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                    <option value="IN_PERSON">In Person</option>
                    <option value="VIDEO">Video Consultation</option>
                  </select>
                  <textarea className="input-field" rows={3} placeholder="Reason for visit" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/>
                  <button type="submit" disabled={booking} className="btn-primary w-full flex items-center justify-center gap-2">
                    {booking ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <><FiCalendar/> Confirm Booking</>}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
