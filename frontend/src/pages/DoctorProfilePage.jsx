import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doctorAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiStar, FiClock, FiAward, FiVideo, FiCalendar, FiMapPin } from 'react-icons/fi';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorAPI.getById(id)
      .then(({data}) => setDoctor(data.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    </div>
  );

  if (!doctor) return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 text-center py-20"><p className="text-gray-500">Doctor not found</p></div>
    </div>
  );

  const days = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
  const slotsByDay = days.reduce((acc, day) => {
    acc[day] = (doctor.timeSlots || []).filter(s => s.dayOfWeek === day);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pb-12">
        <div className="glass-card p-8 mb-6 animate-fade-in">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-hospital-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {doctor.firstName?.[0]}{doctor.lastName?.[0]}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{doctor.firstName} {doctor.lastName}</h1>
              <p className="text-primary-600 font-medium text-lg">{doctor.specialization}</p>
              <p className="text-gray-500 mt-1">{doctor.qualification}</p>
              <div className="flex flex-wrap gap-4 mt-4">
                <span className="flex items-center gap-1 text-sm text-gray-600"><FiStar className="text-yellow-500"/> {doctor.rating || '—'} ({doctor.totalReviews} reviews)</span>
                <span className="flex items-center gap-1 text-sm text-gray-600"><FiAward className="text-blue-500"/> {doctor.experienceYears} years exp.</span>
                {doctor.departmentName && <span className="flex items-center gap-1 text-sm text-gray-600"><FiMapPin className="text-green-500"/> {doctor.departmentName}</span>}
                {doctor.availableForVideo && <span className="badge-info"><FiVideo size={12}/> Video Available</span>}
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gradient">${doctor.consultationFee}</p>
              <p className="text-sm text-gray-500">per consultation</p>
              <Link to={`/book-appointment?doctor=${doctor.id}`} className="btn-primary mt-4 inline-flex items-center gap-2 text-sm">
                <FiCalendar size={16}/> Book Appointment
              </Link>
            </div>
          </div>
          {doctor.bio && <p className="mt-6 text-gray-600 leading-relaxed border-t border-gray-100 pt-6">{doctor.bio}</p>}
        </div>

        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><FiClock/> Available Time Slots</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {days.filter(d => slotsByDay[d].length > 0).map(day => (
              <div key={day} className="p-4 bg-gray-50 rounded-xl">
                <h4 className="font-semibold text-gray-800 mb-2">{day.charAt(0) + day.slice(1).toLowerCase()}</h4>
                <div className="space-y-1">
                  {slotsByDay[day].map((slot,i) => (
                    <div key={i} className="text-sm text-gray-600 flex items-center gap-2">
                      <FiClock size={12} className="text-primary-500"/> {slot.startTime} - {slot.endTime}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
