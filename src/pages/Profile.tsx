import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  Mail, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Activity, 
  ShieldCheck,
  CreditCard,
  Settings,
  Bell,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit, updateDoc, doc } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';
import { OperationType, handleFirestoreError } from '../lib/firebase';
import { format } from 'date-fns';

interface Appointment {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  doctor: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: any;
}

interface ActivityItem {
  id: string;
  userId: string;
  type: 'VIEW_DOCTOR' | 'BOOK_APPOINTMENT' | 'CANCEL_APPOINTMENT' | 'VIEW_PAGE';
  title: string;
  description?: string;
  createdAt: any;
}

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  read: boolean;
  appointmentId?: string;
  createdAt: any;
}

const Profile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activities, setActivities] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    upcoming: 0,
    completed: 0,
    cancelled: 0
  });

  useEffect(() => {
    const fetchUserActivity = async () => {
      if (!user) return;

      try {
        // Fetch Appointments
        const appointmentsQ = query(
          collection(db, 'appointments'),
          where('userId', '==', user.uid)
        );
        
        // Fetch Activities
        const activitiesQ = query(
          collection(db, 'activities'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(10)
        );

        // Fetch Notifications
        const notificationsQ = query(
          collection(db, 'notifications'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        
        const snapshots = await Promise.all([
          getDocs(appointmentsQ),
          getDocs(activitiesQ),
          getDocs(notificationsQ)
        ]).catch(err => {
          handleFirestoreError(err, OperationType.LIST, 'profile_data');
          return [null, null, null] as any;
        });

        const [appSnapshot, actSnapshot, notifSnapshot] = snapshots;
        if (!appSnapshot || !actSnapshot) return;

        const appData = appSnapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data(),
          originalType: 'appointment' 
        } as Appointment & { originalType: string }));

        const actData = actSnapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data(),
          originalType: 'activity'
        } as ActivityItem & { originalType: string }));

        if (notifSnapshot) {
          const notifData = notifSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as Notification));
          setNotifications(notifData);
        }

        // Merge and sort activities... (rest of logic same)
        const combined = [
          ...appData.map(app => ({
            id: app.id,
            title: `Appointment: ${app.doctor}`,
            type: app.status === 'cancelled' ? 'CANCEL_APPOINTMENT' : 'BOOK_APPOINTMENT',
            createdAt: app.createdAt,
            details: `${app.department} - ${app.date}`,
            status: app.status
          })),
          ...actData.map(act => ({
            id: act.id,
            title: act.title,
            type: act.type,
            createdAt: act.createdAt,
            details: act.description || '',
            status: null
          }))
        ];

        const sorted = combined.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        });

        setActivities(sorted.slice(0, 10));

        const now = new Date();
        const statsData = appData.reduce((acc, app) => {
          acc.total++;
          if (app.status === 'cancelled') {
            acc.cancelled++;
          } else {
            const appDate = new Date(app.date);
            if (appDate >= now) {
              acc.upcoming++;
            } else {
              acc.completed++;
            }
          }
          return acc;
        }, { total: 0, upcoming: 0, completed: 0, cancelled: 0 });
        
        setStats(statsData);
      } catch (error: any) {
        console.error('Error fetching profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserActivity();
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  if (!user) return null;

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'BOOK_APPOINTMENT': return <Calendar className="text-teal-600" size={20} />;
      case 'CANCEL_APPOINTMENT': return <Clock className="text-red-600" size={20} />;
      case 'VIEW_DOCTOR': return <UserIcon className="text-blue-600" size={20} />;
      default: return <Activity className="text-slate-600" size={20} />;
    }
  };

  const getActivityBg = (type: string) => {
    switch (type) {
      case 'BOOK_APPOINTMENT': return 'bg-teal-50';
      case 'CANCEL_APPOINTMENT': return 'bg-red-50';
      case 'VIEW_DOCTOR': return 'bg-blue-50';
      default: return 'bg-slate-50';
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Navigation */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold mb-6 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to previous page
        </motion.button>

        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-8 overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-50 rounded-full -mr-32 -mt-32 opacity-50 blur-3xl" />
          <div className="relative flex flex-col md:flex-row items-center gap-8">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-teal-600 flex items-center justify-center text-white text-5xl font-bold shadow-xl shadow-teal-100 ring-4 ring-white">
                {user.displayName?.[0] || 'U'}
              </div>
              <div className="absolute bottom-1 right-1 bg-green-500 w-6 h-6 rounded-full border-4 border-white" />
            </div>
            
            <div className="text-center md:text-left flex-grow">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{user.displayName}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-slate-500 text-sm">
                <span className="flex items-center gap-2">
                  <Mail size={16} className="text-teal-600" />
                  {user.email}
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-teal-600" />
                  Verified Account
                </span>
                <span className="flex items-center gap-2">
                  <Clock size={16} className="text-teal-600" />
                  Joined {new Date(user.metadata.creationTime || '').toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button className="p-3 rounded-2xl bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200">
                <Settings size={20} />
              </button>
              <button className="p-3 rounded-2xl bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200">
                <Bell size={20} />
              </button>
            </div>
          </div>
        </motion.div>
        
        {/* Notifications Bar */}
        <AnimatePresence>
          {notifications.some(n => !n.read) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-8"
            >
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="bg-teal-600 px-6 py-3 text-white flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Bell size={18} />
                    <span className="font-bold text-sm">New Notifications</span>
                  </div>
                </div>
                <div className="divide-y divide-slate-50">
                  {notifications.filter(n => !n.read).map(notif => (
                    <div key={notif.id} className="p-4 flex items-start gap-4 hover:bg-slate-50 transition-colors">
                      <div className={`mt-1 p-2 rounded-xl flex-shrink-0 ${
                        notif.type === 'success' ? 'bg-green-50 text-green-600' :
                        notif.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {notif.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-slate-900 text-sm">{notif.title}</h4>
                        <p className="text-slate-500 text-xs mt-0.5">{notif.message}</p>
                        <p className="text-[10px] text-slate-400 mt-2">
                          {notif.createdAt?.toDate ? format(notif.createdAt.toDate(), 'MMM d, h:mm a') : 'Just now'}
                        </p>
                      </div>
                      <button 
                        onClick={() => markAsRead(notif.id)}
                        className="text-teal-600 font-bold text-xs hover:underline decoration-2 underline-offset-4"
                      >
                        Got it
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats Grid */}
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Visits', value: stats.total, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Upcoming', value: stats.upcoming, icon: Calendar, color: 'text-teal-600', bg: 'bg-teal-50' },
                { label: 'Completed', value: stats.completed, icon: ShieldCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                { label: 'Cancelled', value: stats.cancelled, icon: Clock, color: 'text-red-600', bg: 'bg-red-50' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center"
                >
                  <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <stat.icon size={24} />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-1 font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
                <Link to="/my-appointments" className="text-sm font-bold text-teal-600 hover:underline">
                  View All
                </Link>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-2xl" />
                  ))}
                </div>
              ) : activities.length > 0 ? (
                <div className="space-y-6">
                  {activities.map((act, i) => (
                    <div key={act.id} className="flex items-center gap-4 group">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${getActivityBg(act.type)}`}>
                        {getActivityIcon(act.type)}
                      </div>
                      <div className="flex-grow pb-4 border-b border-slate-100 group-last:border-0">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-bold text-slate-900">{act.title}</h3>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {act.createdAt?.toDate ? format(act.createdAt.toDate(), 'MMM d, h:mm a') : 'Recent'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-sm text-slate-500 leading-none">
                            {act.details}
                          </p>
                          {act.status && (
                            <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-1 rounded-lg ${
                              act.status === 'confirmed' ? 'bg-green-50 text-green-700' :
                              act.status === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                            }`}>
                              {act.status}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Activity size={32} />
                  </div>
                  <p className="text-slate-500">No recent activity to show.</p>
                  <Link to="/book-appointment" className="text-teal-600 font-bold mt-2 inline-block">
                    Book your first appointment
                  </Link>
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-teal-600 rounded-3xl p-8 text-white shadow-xl shadow-teal-100 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
              <h3 className="text-lg font-bold mb-4">Membership Status</h3>
              <div className="flex items-center gap-3 mb-6">
                <ShieldCheck size={32} />
                <div>
                  <p className="text-teal-100 text-xs">Current Plan</p>
                  <p className="font-bold">Premium Wellness</p>
                </div>
              </div>
              <button className="w-full bg-white text-teal-600 py-3 rounded-xl font-bold text-sm hover:bg-teal-50 transition-colors">
                Upgrade Plan
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100"
            >
              <h3 className="text-lg font-bold text-slate-900 mb-6">Account Details</h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Member ID</p>
                    <p className="text-sm font-bold text-slate-900">WC-{user.uid.slice(0, 8).toUpperCase()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Last Login</p>
                    <p className="text-sm font-bold text-slate-900">{new Date(user.metadata.lastSignInTime || '').toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <div className="mt-8 pt-8 border-t border-slate-100">
                 <button className="text-red-500 text-sm font-bold hover:underline">
                    Deactivate Account
                 </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
