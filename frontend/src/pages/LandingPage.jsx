import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FiCalendar, FiClock, FiShield, FiSmartphone, FiStar, FiUsers, FiActivity, FiHeart, FiArrowRight, FiCheck } from 'react-icons/fi';

const features = [
  { icon: FiCalendar, title: 'Smart Booking', description: 'Book appointments online 24/7 with real-time availability checking and instant confirmation.', color: 'from-blue-500 to-blue-600' },
  { icon: FiClock, title: 'Zero Wait Time', description: 'AI-powered scheduling reduces waiting time with smart queue management and estimated times.', color: 'from-green-500 to-emerald-600' },
  { icon: FiShield, title: 'Secure & Private', description: 'HIPAA-compliant platform with encrypted data, secure authentication, and role-based access.', color: 'from-purple-500 to-purple-600' },
  { icon: FiSmartphone, title: 'QR Check-in', description: 'Skip the reception desk. Scan your QR code for instant check-in upon hospital arrival.', color: 'from-orange-500 to-orange-600' },
  { icon: FiStar, title: 'AI Recommendations', description: 'Get intelligent doctor recommendations based on your symptoms, ratings, and availability.', color: 'from-pink-500 to-rose-600' },
  { icon: FiActivity, title: 'Live Analytics', description: 'Real-time dashboards for patients, doctors, and administrators to track and optimize care.', color: 'from-teal-500 to-cyan-600' },
];

const stats = [
  { value: '50K+', label: 'Patients Served' },
  { value: '200+', label: 'Expert Doctors' },
  { value: '99%', label: 'Satisfaction Rate' },
  { value: '24/7', label: 'Available' },
];

const specializations = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'Pediatrics',
  'Ophthalmology', 'ENT', 'Psychiatry', 'General Medicine', 'Gynecology'
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center gradient-hero overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-hospital-500/10 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl animate-float" style={{animationDelay: '4s'}}></div>
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-primary-200 text-sm font-medium mb-8 border border-white/10">
                <FiHeart className="text-red-400" /> Trusted by 50,000+ patients
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-white leading-tight mb-6">
                Your Health,<br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-300 via-hospital-300 to-accent-300">
                  Simplified.
                </span>
              </h1>
              <p className="text-xl text-gray-300 max-w-lg leading-relaxed mb-8">
                Book appointments in seconds, get AI-powered doctor recommendations, and manage your healthcare journey — all from one smart platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="btn-primary text-center text-lg px-8 py-4 flex items-center justify-center gap-2">
                  Get Started <FiArrowRight />
                </Link>
                <Link to="/book-appointment" className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded-xl font-semibold hover:bg-white/20 transition-all text-center text-lg">
                  Book Now
                </Link>
              </div>
            </div>

            {/* Hero Card */}
            <div className="hidden lg:block animate-slide-up">
              <div className="relative">
                <div className="glass-card p-8 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-hospital-500 flex items-center justify-center shadow-lg">
                      <FiUsers className="text-white" size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">Quick Appointment</h3>
                      <p className="text-gray-500">Book in under 60 seconds</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {['Choose your specialization', 'Select a top-rated doctor', 'Pick your time slot', 'Confirm & get QR code'].map((step, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-primary-50 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">{i + 1}</div>
                        <span className="text-gray-700 font-medium">{step}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-hospital-600 font-medium">
                    <FiCheck /> Average booking time: 45 seconds
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-hospital-400 to-hospital-600 rounded-2xl flex items-center justify-center shadow-xl animate-float">
                  <div className="text-center text-white">
                    <div className="text-2xl font-bold">AI</div>
                    <div className="text-xs opacity-80">Powered</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative -mt-16 z-10 max-w-5xl mx-auto px-4">
        <div className="glass-card p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl md:text-4xl font-extrabold text-gradient">{stat.value}</div>
              <div className="text-gray-500 font-medium mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Why Choose SmartHospital?</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Experience healthcare reimagined with cutting-edge technology and patient-first design.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div key={i} className="glass-card p-8 card-hover group">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="text-white" size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Our Specializations</h2>
            <p className="text-lg text-gray-500">Expert care across all major medical disciplines</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {specializations.map((spec, i) => (
              <div key={i} className="px-6 py-3 bg-white rounded-xl shadow-sm border border-gray-100 text-gray-700 font-medium hover:shadow-md hover:border-primary-200 hover:text-primary-600 transition-all cursor-pointer">
                {spec}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-6">Ready to Take Control of Your Health?</h2>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            Join thousands of patients who trust SmartHospital for their healthcare needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-10 py-4 inline-flex items-center justify-center gap-2">
              Create Account <FiArrowRight />
            </Link>
            <Link to="/book-appointment" className="px-10 py-4 bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded-xl font-semibold hover:bg-white/20 transition-all text-center text-lg">
              Book Appointment
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
