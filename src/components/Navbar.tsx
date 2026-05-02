import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Landmark as Hospital, LogOut, User as UserIcon, Bell } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Navbar: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      where('read', '==', false)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUnreadCount(snapshot.size);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Departments', path: '/departments' },
    { name: 'Doctors', path: '/doctors' },
  ];

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
        scrolled
          ? 'bg-white/90 backdrop-blur-md py-3 border-slate-200 shadow-sm'
          : 'bg-transparent py-5 border-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-teal-600 w-10 h-10 rounded-lg flex items-center justify-center text-white transition-transform group-hover:scale-105">
              <Hospital size={24} />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">
              WeCare<span className="text-teal-600 underline underline-offset-4 decoration-2">Hospital</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-teal-600',
                  location.pathname === link.path ? 'text-teal-600' : 'text-slate-600'
                )}
              >
                {link.name}
              </Link>
            ))}
            
            {user ? (
              <div className="flex items-center gap-6 border-l border-slate-200 pl-6 h-8">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="text-sm font-extrabold text-teal-600 bg-teal-50 px-3 py-1 rounded-lg border border-teal-100 hover:bg-teal-100 transition-colors"
                  >
                    Admin Portal
                  </Link>
                )}
                <Link
                  to="/my-appointments"
                  className="text-sm font-bold text-slate-600 hover:text-teal-600 transition-colors"
                >
                  My Appointments
                </Link>
                <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity relative group/notif">
                  <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600">
                    <UserIcon size={16} />
                  </div>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                  <span className="text-xs font-bold text-slate-900 border-b-2 border-transparent">
                    {user.displayName?.split(' ')[0] || 'User'}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-red-500 transition-colors p-1"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
                <Link
                  to="/book-appointment"
                  className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                  id="appointment-button-desktop"
                >
                  New Booking
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-bold text-slate-600 hover:text-teal-600 transition-colors px-4"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="bg-teal-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-teal-700 transition-all shadow-lg shadow-teal-100"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-slate-600"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div
        className={cn(
          'md:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200 overflow-hidden transition-all duration-300',
          isOpen ? 'max-h-[30rem] py-4' : 'max-h-0'
        )}
      >
        <div className="flex flex-col px-4 gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'text-base font-medium py-2 border-b border-slate-100 last:border-0',
                location.pathname === link.path ? 'text-teal-600' : 'text-slate-600'
              )}
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}

          {user ? (
            <>
              {isAdmin && (
                <Link 
                  to="/admin" 
                  className="w-full text-teal-600 font-extrabold text-sm py-3 border-b border-slate-100 flex items-center justify-between"
                  onClick={() => setIsOpen(false)}
                >
                  <span>Admin Portal</span>
                  <span className="bg-teal-600 text-white text-[10px] px-2 py-0.5 rounded-full">ALL BOOKINGS</span>
                </Link>
              )}
              <Link to="/profile" className="flex items-center justify-between py-2 border-b border-slate-100" onClick={() => setIsOpen(false)}>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600">
                      <UserIcon size={20} />
                    </div>
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{user.displayName}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-red-50 text-red-600 font-extrabold px-2 py-1 rounded-full uppercase">
                    New Message
                  </span>
                )}
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setIsOpen(false);
                }}
                className="w-full text-left py-3 text-red-500 font-bold text-sm border-b border-slate-100"
              >
                 Logout from Account
              </button>
              <Link
                to="/my-appointments"
                className="text-slate-600 font-bold text-sm py-2 hover:text-teal-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                My Appointments
              </Link>
              <Link
                to="/book-appointment"
                className="bg-teal-600 text-white px-5 py-3 rounded-xl text-center font-semibold mb-4"
                onClick={() => setIsOpen(false)}
                id="appointment-button-mobile"
              >
                Book Appointment
              </Link>
            </>
          ) : (
            <div className="flex flex-col gap-3 py-2">
              <Link
                to="/login"
                className="w-full py-3 text-center font-bold text-slate-600 border border-slate-200 rounded-xl"
                onClick={() => setIsOpen(false)}
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="w-full py-3 text-center font-bold text-white bg-teal-600 rounded-xl"
                onClick={() => setIsOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
