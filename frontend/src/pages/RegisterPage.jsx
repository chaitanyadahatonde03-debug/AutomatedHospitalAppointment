import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { FiUser, FiMail, FiLock, FiPhone, FiArrowRight } from 'react-icons/fi';

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    phone: '', dateOfBirth: '', gender: '', bloodGroup: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await authAPI.register(form);
      const authData = data.data;
      login({
        id: authData.id, email: authData.email, firstName: authData.firstName,
        lastName: authData.lastName, role: authData.role,
      }, authData.token);
      navigate('/patient/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl animate-float"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-hospital-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'2s'}}></div>

      <div className="w-full max-w-lg animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
              <span className="text-white text-xl font-bold">H+</span>
            </div>
            <span className="text-2xl font-bold text-white">SmartHospital</span>
          </Link>
        </div>

        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
            <p className="text-gray-500 mt-2">Join us for better healthcare</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input type="text" placeholder="First Name" required className="input-field pl-11"
                  value={form.firstName} onChange={e => update('firstName', e.target.value)} />
              </div>
              <div>
                <input type="text" placeholder="Last Name" required className="input-field"
                  value={form.lastName} onChange={e => update('lastName', e.target.value)} />
              </div>
            </div>

            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="email" placeholder="Email address" required className="input-field pl-11"
                value={form.email} onChange={e => update('email', e.target.value)} />
            </div>

            <div className="relative">
              <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="tel" placeholder="Phone number" className="input-field pl-11"
                value={form.phone} onChange={e => update('phone', e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input type="date" className="input-field" placeholder="Date of Birth"
                value={form.dateOfBirth} onChange={e => update('dateOfBirth', e.target.value)} />
              <select className="input-field" value={form.gender} onChange={e => update('gender', e.target.value)}>
                <option value="">Gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <select className="input-field" value={form.bloodGroup} onChange={e => update('bloodGroup', e.target.value)}>
              <option value="">Blood Group (Optional)</option>
              {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>

            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="password" placeholder="Password (min 6 chars)" required minLength={6} className="input-field pl-11"
                value={form.password} onChange={e => update('password', e.target.value)} />
            </div>

            <input type="password" placeholder="Confirm Password" required className="input-field"
              value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} />

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Create Account <FiArrowRight /></>
              )}
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
