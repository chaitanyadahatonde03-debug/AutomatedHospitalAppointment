import { Link } from 'react-router-dom';
import { FiHeart, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <span className="text-white text-lg font-bold">H+</span>
              </div>
              <span className="text-xl font-bold text-white">SmartHospital</span>
            </div>
            <p className="text-gray-400 max-w-md leading-relaxed">
              Revolutionizing healthcare with smart appointment scheduling, AI-powered recommendations,
              and seamless patient management. Your health, our priority.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                <FiMail size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                <FiPhone size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/" className="hover:text-primary-400 transition-colors">Home</Link></li>
              <li><Link to="/book-appointment" className="hover:text-primary-400 transition-colors">Book Appointment</Link></li>
              <li><Link to="/register" className="hover:text-primary-400 transition-colors">Register</Link></li>
              <li><Link to="/login" className="hover:text-primary-400 transition-colors">Login</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <FiMapPin size={16} className="text-primary-400" />
                <span>123 Medical Drive, Healthcare City</span>
              </li>
              <li className="flex items-center gap-2">
                <FiPhone size={16} className="text-primary-400" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <FiMail size={16} className="text-primary-400" />
                <span>info@smarthospital.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm">© 2024 SmartHospital. All rights reserved.</p>
          <p className="text-sm flex items-center gap-1">
            Made with <FiHeart className="text-red-500" size={14} /> for better healthcare
          </p>
        </div>
      </div>
    </footer>
  );
}
