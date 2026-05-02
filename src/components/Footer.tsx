import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark as Hospital, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-teal-600 p-2 rounded-xl text-white">
                <Hospital size={24} />
              </div>
              <span className="font-bold text-xl tracking-tight text-white underline decoration-teal-600 underline-offset-4">
                WeCare Hospital
              </span>
            </div>
            <p className="text-sm leading-relaxed opacity-80">
              Providing world-class medical care with compassion and excellence. Your health is our priority, every day, 24/7.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="hover:text-teal-500 transition-colors" id="social-fb">
                <Facebook size={20} />
              </a>
              <a href="#" className="hover:text-teal-500 transition-colors" id="social-tw">
                <Twitter size={20} />
              </a>
              <a href="#" className="hover:text-teal-500 transition-colors" id="social-ig">
                <Instagram size={20} />
              </a>
              <a href="#" className="hover:text-teal-500 transition-colors" id="social-li">
                <Linkedin size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-teal-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-400 transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/departments" className="hover:text-teal-400 transition-colors">Departments</Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-teal-400 transition-colors">Our Doctors</Link>
              </li>
              <li>
                <Link to="/book-appointment" className="hover:text-teal-400 transition-colors">Book Appointment</Link>
              </li>
            </ul>
          </div>

          {/* Departments */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Departments</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/departments" className="hover:text-teal-400 transition-colors">Cardiology</Link></li>
              <li><Link to="/departments" className="hover:text-teal-400 transition-colors">Neurology</Link></li>
              <li><Link to="/departments" className="hover:text-teal-400 transition-colors">Pediatrics</Link></li>
              <li><Link to="/departments" className="hover:text-teal-400 transition-colors">Oncology</Link></li>
              <li><Link to="/departments" className="hover:text-teal-400 transition-colors">Eye Care</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="text-teal-500 mt-1 shrink-0" size={18} />
                <span>123 Medical Drive, Health City, HC 56789</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="text-teal-500 shrink-0" size={18} />
                <span>+1 (234) 567-8900</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="text-teal-500 shrink-0" size={18} />
                <span>contact@wecarehospital.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs opacity-60">
          <p>© {new Date().getFullYear()} WeCare Hospital. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
