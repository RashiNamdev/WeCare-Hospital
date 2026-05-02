import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, doc, deleteDoc, updateDoc, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, logActivity } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, Clock, User as UserIcon, CheckCircle2, 
  Clock3, XCircle, AlertCircle, Trash2, Search, 
  Filter, MoreVertical, Plus, Mail, Phone, ExternalLink,
  ChevronDown, ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { DOCTORS, DEPARTMENTS } from '../constants';
import { handleFirestoreError, OperationType } from '../lib/firebase';

interface Appointment {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  doctor: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: any;
  message?: string;
}

const AdminDashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddingBooking, setIsAddingBooking] = useState(false);
  
  // Form for new booking
  const [newBooking, setNewBooking] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    doctor: '',
    date: '',
    time: '',
    message: ''
  });

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    try {
      const q = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      handleFirestoreError(error, OperationType.LIST, 'appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const docRef = doc(db, 'appointments', id);
      await updateDoc(docRef, { status: newStatus });
      
      const appointment = appointments.find(app => app.id === id);
      
      setAppointments(prev => prev.map(app => 
        app.id === id ? { ...app, status: newStatus as any } : app
      ));

      if (user) {
        await logActivity(user.uid, 'BOOK_APPOINTMENT', `Updated status of appointment ${id} to ${newStatus}`);
      }

      // Send notification to user
      if (appointment && appointment.userId) {
        await addDoc(collection(db, 'notifications'), {
          userId: appointment.userId,
          appointmentId: id,
          title: `Appointment ${newStatus.toUpperCase()}`,
          message: `Your appointment for ${appointment.department} with ${appointment.doctor} on ${format(new Date(appointment.date), 'MMM d, yyyy')} has been ${newStatus}.`,
          type: newStatus === 'confirmed' ? 'success' : 'error',
          read: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error('Update failed:', error);
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this appointment permamently?')) return;
    
    try {
      await deleteDoc(doc(db, 'appointments', id));
      setAppointments(prev => prev.filter(app => app.id !== id));
      alert('Appointment deleted.');
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete appointment.');
    }
  };

  const handleAddBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const payload = {
        ...newBooking,
        userId: newBooking.userId || user.uid, // Use provided userId (e.g. for someone else) or admin's
        status: 'confirmed',
        createdAt: serverTimestamp()
      };
      
      if (!payload.name || !payload.email) {
        alert('Name and Email are required.');
        return;
      }
      
      const docRef = await addDoc(collection(db, 'appointments'), payload);
      
      setAppointments([
        { id: docRef.id, ...payload, createdAt: { toDate: () => new Date() } } as any,
        ...appointments
      ]);
      
      setIsAddingBooking(false);
      setNewBooking({
        name: '', email: '', phone: '', department: '', doctor: '', date: '', time: '', message: ''
      });
      
      await logActivity(user.uid, 'BOOK_APPOINTMENT', `Admin created new appointment for ${newBooking.name}`);
      alert('Booking added successfully!');
    } catch (error) {
      console.error('Add failed:', error);
      handleFirestoreError(error, OperationType.WRITE, 'appointments');
    }
  };

  const filteredAppointments = appointments.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.id.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (!isAdmin) return null;

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-bold mb-4 transition-colors"
          >
            <ArrowLeft size={18} />
            Back
          </motion.button>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2 font-sans tracking-tight">Admin Portal</h1>
          <p className="text-slate-500 font-medium font-sans">Manage all hospital appointments in real-time</p>
        </div>
        
        <button 
          onClick={() => setIsAddingBooking(true)}
          className="bg-teal-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-teal-700 transition-all shadow-lg shadow-teal-100"
        >
          <Plus size={20} />
          New Booking
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Total Bookings', value: appointments.length, color: 'blue', icon: Calendar },
          { label: 'Pending', value: appointments.filter(a => a.status === 'pending').length, color: 'amber', icon: Clock3 },
          { label: 'Confirmed', value: appointments.filter(a => a.status === 'confirmed').length, color: 'teal', icon: CheckCircle2 },
          { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, color: 'red', icon: XCircle },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600 flex items-center justify-center`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-2xl font-extrabold text-slate-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Search by patient, doctor, or ID..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border-transparent rounded-2xl px-6 py-3 font-bold text-slate-600 focus:ring-2 focus:ring-teal-500 outline-none"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans">
            <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Department / Doctor</th>
                <th className="px-6 py-4">Schedule</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <AnimatePresence>
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-6 py-10">
                        <div className="h-4 bg-slate-100 rounded w-full"></div>
                      </td>
                    </tr>
                  ))
                ) : filteredAppointments.length > 0 ? (
                  filteredAppointments.map((app) => (
                    <motion.tr 
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      key={app.id} 
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                            <UserIcon size={20} />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{app.name}</div>
                            <div className="text-xs text-slate-400 flex items-center gap-1">
                              <Mail size={12} /> {app.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{app.doctor}</div>
                        <div className="text-xs text-teal-600 font-bold">{app.department}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-600 font-bold text-sm">
                          <Calendar size={14} /> {format(new Date(app.date), 'MMM d, yyyy')}
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 text-xs mt-1">
                          <Clock size={12} /> {app.time}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${
                          app.status === 'confirmed' ? 'bg-teal-50 text-teal-600' :
                          app.status === 'cancelled' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="relative group/menu inline-block">
                            <button className="p-2 hover:bg-white rounded-xl transition-all">
                              <MoreVertical size={18} className="text-slate-400" />
                            </button>
                            <div className="absolute right-0 top-full mt-1 hidden group-hover/menu:block bg-white shadow-2xl border border-slate-100 rounded-2xl w-48 z-10 p-2 overflow-hidden">
                              <button 
                                onClick={() => handleUpdateStatus(app.id, 'confirmed')}
                                className="w-full text-left px-4 py-2 hover:bg-teal-50 text-teal-600 font-bold text-sm rounded-xl transition-all"
                              >
                                Confirm
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(app.id, 'cancelled')}
                                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 font-bold text-sm rounded-xl transition-all"
                              >
                                Cancel
                              </button>
                              <div className="h-px bg-slate-100 my-1"></div>
                              <button 
                                onClick={() => handleDelete(app.id)}
                                className="w-full text-left px-4 py-2 hover:bg-slate-50 text-slate-500 font-bold text-sm rounded-xl transition-all flex items-center gap-2"
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-bold">
                      No appointments found matching filters.
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Booking Modal */}
      <AnimatePresence>
        {isAddingBooking && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingBooking(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden"
            >
              <div className="bg-teal-600 p-8 text-white flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Quick Administrative Booking</h2>
                  <p className="text-teal-100 font-medium">Add a new patient appointment manually</p>
                </div>
                <button 
                  onClick={() => setIsAddingBooking(false)}
                  className="p-3 bg-teal-500 hover:bg-teal-400 rounded-2xl transition-colors"
                >
                  <ArrowLeft className="rotate-90" size={24} />
                </button>
              </div>
              
              <form onSubmit={handleAddBooking} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                    <input 
                      required
                      className="w-full px-5 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                      placeholder="Patient Name"
                      value={newBooking.name}
                      onChange={(e) => setNewBooking({...newBooking, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
                    <input 
                      required
                      type="email"
                      className="w-full px-5 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                      placeholder="patient@example.com"
                      value={newBooking.email}
                      onChange={(e) => setNewBooking({...newBooking, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Department</label>
                    <select 
                      required
                      className="w-full px-5 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                      value={newBooking.department}
                      onChange={(e) => setNewBooking({...newBooking, department: e.target.value, doctor: ''})}
                    >
                      <option value="">Select Dept</option>
                      {DEPARTMENTS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Doctor</label>
                    <select 
                      required
                      className="w-full px-5 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                      value={newBooking.doctor}
                      onChange={(e) => setNewBooking({...newBooking, doctor: e.target.value})}
                    >
                      <option value="">Select Doctor</option>
                      {DOCTORS
                        .filter(d => {
                          const deptId = DEPARTMENTS.find(dept => dept.name === newBooking.department)?.id;
                          return !newBooking.department || d.departmentId === deptId;
                        })
                        .map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Date</label>
                    <input 
                      required
                      type="date"
                      className="w-full px-5 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-slate-600"
                      value={newBooking.date}
                      onChange={(e) => setNewBooking({...newBooking, date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Time</label>
                    <input 
                      required
                      type="time"
                      className="w-full px-5 py-4 bg-slate-50 border-transparent rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-slate-600"
                      value={newBooking.time}
                      onChange={(e) => setNewBooking({...newBooking, time: e.target.value})}
                    />
                  </div>
                </div>
                
                <button 
                  type="submit"
                  className="w-full py-5 bg-teal-600 text-white rounded-[2rem] font-bold text-lg hover:bg-teal-700 transition-all shadow-xl shadow-teal-100 flex items-center justify-center gap-3"
                >
                  Confirm & Save Appointment
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
