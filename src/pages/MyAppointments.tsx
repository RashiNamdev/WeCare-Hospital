import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db, logActivity } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Calendar, Clock, User as UserIcon, CheckCircle2, Clock3, XCircle, AlertCircle, Trash2, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { handleFirestoreError, OperationType } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

interface Appointment {
  id: string;
  userId: string;
  name: string;
  department: string;
  doctor: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: any;
}

const MyAppointments: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'appointments'),
          where('userId', '==', user.uid)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
        
        // Sort by createdAt desc in memory
        data.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        });

        setAppointments(data);
      } catch (error) {
        console.error('Error fetching appointments:', error);
        handleFirestoreError(error, OperationType.LIST, 'appointments');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [user]);

  const handleCancel = async (id: string) => {
    if (!user) {
      alert('You must be logged in to manage appointments.');
      return;
    }

    if (!window.confirm('Are you sure you want to remove this appointment? This action cannot be undone.')) return;
    
    setCancellingId(id);
    
    try {
      const docRef = doc(db, 'appointments', id);
      
      // Get info for logging
      const appointmentToCancel = appointments.find(a => a.id === id);
      
      // Perform deletion from Firestore
      await deleteDoc(docRef);

      // Log activity
      if (user && appointmentToCancel) {
        await logActivity(
          user.uid,
          'CANCEL_APPOINTMENT',
          `Cancelled appointment with Dr. ${appointmentToCancel.doctor}`,
          { doctor: appointmentToCancel.doctor, date: appointmentToCancel.date }
        );
      }
      
      // Update local state by filtering out the removed appointment
      setAppointments(prev => prev.filter(app => app.id !== id));
      
      alert('The appointment has been successfully removed.');
    } catch (error: any) {
      console.error('[DEBUG] Removal failed:', error);
      
      let errorMsg = 'Failed to remove appointment. ';
      if (error.code === 'permission-denied') {
        errorMsg += 'Permission denied. Please ensure you are the owner of this appointment and your Firestore rules are correctly applied.';
      } else if (error.message && error.message.includes('Quota exceeded')) {
        errorMsg += 'Firestore Quota exceeded. Please try again tomorrow.';
      } else {
        errorMsg += error.message || 'An unexpected error occurred.';
      }
      
      alert(errorMsg);
      
      try {
        handleFirestoreError(error, OperationType.DELETE, `appointments/${id}`);
      } catch (e) {
        // Logged
      }
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle2 className="text-green-500" size={18} />;
      case 'cancelled': return <XCircle className="text-red-500" size={18} />;
      default: return <Clock3 className="text-amber-500" size={18} />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-50 text-green-700 border-green-100';
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  if (loading) {
    return (
      <div className="pt-32 pb-20 px-4 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-4 text-slate-500 font-medium">Loading your appointments...</p>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto">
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

      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">My Appointments</h1>
        <p className="text-slate-500 font-medium">View and manage your scheduled medical consultations</p>
      </div>

      {appointments.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-12 text-center border border-slate-100 shadow-xl shadow-slate-200/50">
          <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Calendar size={40} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Appointments Yet</h2>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto">
            You haven't booked any medical appointments yet. Start your journey to better health today.
          </p>
          <a 
            href="/book-appointment" 
            className="inline-flex bg-teal-600 text-white px-8 py-4 rounded-full font-bold hover:bg-teal-700 transition-all shadow-xl shadow-teal-100"
          >
            Book Your First Appointment
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {appointments.map((appointment, idx) => (
            <motion.div
              key={appointment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-md hover:shadow-xl transition-all group relative overflow-hidden"
            >
              <div className={`absolute top-0 right-0 px-6 py-2 rounded-bl-3xl border-l border-b text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${getStatusClass(appointment.status)}`}>
                {getStatusIcon(appointment.status)}
                {appointment.status}
              </div>

              <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
                  <UserIcon size={24} />
                </div>
                <div className="grow">
                  <p className="text-teal-600 font-bold text-sm uppercase tracking-wider mb-1">{appointment.department}</p>
                  <h3 className="text-xl font-bold text-slate-900 mb-4">Dr. {appointment.doctor}</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 text-slate-600 text-sm">
                      <Calendar className="text-teal-500" size={18} />
                      <span>{format(new Date(appointment.date), 'MMMM do, yyyy')}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600 text-sm">
                      <Clock className="text-teal-500" size={18} />
                      <span>{appointment.time}</span>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between gap-4">
                    <div className="text-xs text-slate-400">
                      Booked on {appointment.createdAt?.toDate ? format(appointment.createdAt.toDate(), 'MMM d, h:mm a') : 'Recently'}
                    </div>
                    {appointment.status !== 'cancelled' && (
                        <button
                          disabled={cancellingId === appointment.id}
                          onClick={() => handleCancel(appointment.id)}
                          className="text-xs font-bold text-red-500 hover:text-white hover:bg-red-500 border border-red-500 bg-red-50 px-4 py-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {cancellingId === appointment.id ? (
                            <>
                              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Removing...
                            </>
                          ) : (
                            <>
                              <Trash2 size={14} />
                              Cancel Booking
                            </>
                          )}
                        </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="mt-12 bg-amber-50 border border-amber-100 rounded-3xl p-6 flex gap-4">
        <AlertCircle className="text-amber-500 shrink-0" size={24} />
        <div>
          <h4 className="font-bold text-amber-900 text-sm mb-1">Important Information</h4>
          <p className="text-amber-700 text-xs leading-relaxed">
            Please arrive at least 15 minutes before your scheduled appointment time. 
            If you need to reschedule, please call our 24/7 support line at +1 (234) 567-890.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MyAppointments;
