import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays } from 'date-fns';
import { DOCTORS, DEPARTMENTS } from '../constants';
import { Calendar, Clock, User, Mail, Phone, MessageSquare, ChevronRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, logActivity } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firebase';

const Appointment: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const initialDoctorId = searchParams.get('doctor') || '';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    doctor: initialDoctorId,
    date: '',
    time: '',
    message: ''
  });

  // Update doctor if search param changes
  useEffect(() => {
    if (initialDoctorId) {
      const doc = DOCTORS.find(d => d.id === initialDoctorId);
      if (doc) {
        setFormData(prev => ({ 
          ...prev, 
          doctor: initialDoctorId,
          department: doc.departmentId 
        }));
      }
    }
  }, [initialDoctorId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      // If department changes, clear doctor selection (unless doctor is in that dept)
      if (name === 'department' && prev.doctor) {
        const doc = DOCTORS.find(d => d.id === prev.doctor);
        if (doc && doc.departmentId !== value) {
          newData.doctor = '';
        }
      }
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (!formData.time) {
      setSubmitError('Please select a time slot before confirming.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);
    
    try {
      const appointmentsRef = collection(db, 'appointments');
      const payload = {
        ...formData,
        userId: user.uid,
        status: 'pending',
        createdAt: serverTimestamp()
      };
      
      await addDoc(appointmentsRef, payload);
      
      // Log Activity
      if (user) {
        const doctorName = DOCTORS.find(d => d.id === formData.doctor)?.name || 'a doctor';
        await logActivity(
          user.uid, 
          'BOOK_APPOINTMENT', 
          `Booked appointment with ${doctorName}`,
          { doctorId: formData.doctor, department: formData.department }
        );
      }
      
      setIsSubmitting(false);
      setIsSubmitted(true);
      window.scrollTo(0, 0);
    } catch (error: any) {
      setIsSubmitting(false);
      console.error("Booking error:", error);
      
      if (error.message.includes('permission-denied') || error.message.includes('Missing or insufficient permissions')) {
        setSubmitError("Booking failed: Missing or insufficient permissions. This usually means the Firestore Security Rules in your Firebase Console are not set correctly. Please ensure you have pasted the rules I provided earlier.");
      } else {
        setSubmitError(`Booking failed: ${error.message || 'An unknown error occurred'}. Please try again.`);
      }
      
      handleFirestoreError(error, OperationType.CREATE, 'appointments');
    }
  };

  const availableDoctors = formData.department 
    ? DOCTORS.filter(d => d.departmentId === formData.department)
    : DOCTORS;

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  if (isSubmitted) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-white rounded-[3rem] p-12 text-center shadow-2xl border border-slate-100"
        >
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Appointment Request Sent!</h2>
          <p className="text-slate-600 mb-10 leading-relaxed">
            Thank you, <span className="font-bold text-slate-900">{formData.name}</span>. Our team will review your request and contact you via email at <span className="text-teal-600 font-medium">{formData.email}</span> within 24 hours to confirm your time slot with {DOCTORS.find(d => d.id === formData.doctor)?.name}.
          </p>
          <div className="bg-slate-50 p-6 rounded-3xl mb-10 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 uppercase tracking-widest font-bold text-[10px]">Reference ID</span>
              <span className="font-mono font-bold text-slate-900">WC-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 uppercase tracking-widest font-bold text-[10px]">Date & Time</span>
              <span className="font-bold text-slate-900">{formData.date} at {formData.time}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="bg-teal-600 text-white px-10 py-4 rounded-full font-bold hover:bg-teal-700 transition-colors"
          >
            Return to Homepage
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-12">
            <div>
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
              <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Book Your <br />
                <span className="text-teal-600">Consultation</span>
              </h1>
              <p className="text-slate-600 text-lg leading-relaxed max-w-md">
                Taking the first step towards your recovery is simple. Fill out the form and our specialized medical team will get in touch.
              </p>
            </div>

            <div className="space-y-6">
              {[
                { title: 'Choose Your Doctor', desc: 'Select from our list of board-certified specialists.' },
                { title: 'Pick a Time', desc: 'Choose a date and time slot that fits your schedule.' },
                { title: 'Get Confirmation', desc: 'Receive a call or email from our desk within 24 hours.' },
              ].map((step, idx) => (
                <div key={idx} className="flex gap-5 group">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-teal-600 font-bold border border-slate-200 shadow-sm group-hover:bg-teal-600 group-hover:text-white transition-all transform group-hover:scale-110">
                    0{idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{step.title}</h4>
                    <p className="text-slate-600 text-sm">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-8 bg-teal-600 rounded-[2.5rem] text-white overflow-hidden relative shadow-2xl shadow-teal-200">
               <Calendar className="absolute -bottom-10 -right-10 opacity-10 pointer-events-none" size={200} />
               <h4 className="text-xl font-bold mb-4">Patient Support</h4>
               <p className="text-teal-100 text-sm mb-6 leading-relaxed">
                 Having trouble with the booking form? Call our dedicated support line for 24/7 assistance with scheduling.
               </p>
               <a href="tel:+1234567890" className="inline-flex items-center gap-3 bg-white text-teal-600 px-6 py-3 rounded-full font-bold text-sm shadow-lg">
                 <Phone size={18} /> +1 (234) 567-890
               </a>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[3rem] p-8 lg:p-12 shadow-2xl shadow-slate-200/50 border border-slate-100"
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Personal Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        required
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 pl-12 pr-4 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john@example.com"
                        className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 pl-12 pr-4 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        required
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+1 (234) 567-890"
                        className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 pl-12 pr-4 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Department</label>
                    <div className="relative">
                      <select
                        required
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 px-4 transition-all appearance-none cursor-pointer"
                      >
                        <option value="">Select Department</option>
                        {DEPARTMENTS.map(dept => (
                          <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Medical Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Select Doctor</label>
                    <div className="relative">
                      <select
                        required
                        name="doctor"
                        value={formData.doctor}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 px-4 transition-all appearance-none cursor-pointer"
                        disabled={!formData.department}
                      >
                        <option value="">{formData.department ? 'Choose Specialist' : 'Select Department First'}</option>
                        {availableDoctors.map(doc => (
                          <option key={doc.id} value={doc.id}>{doc.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Preferred Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                      <input
                        required
                        type="date"
                        name="date"
                        min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                        value={formData.date}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 pl-12 pr-4 transition-all cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Time & Message */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Available Time Slots</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {timeSlots.map(time => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, time }))}
                        className={`py-3 rounded-xl text-sm font-bold transition-all border-2 ${
                          formData.time === time
                            ? 'bg-teal-600 border-teal-600 text-white shadow-lg'
                            : 'bg-white border-slate-100 text-slate-600 hover:border-teal-200'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-4">Notes / Symptoms (Optional)</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-4 text-slate-400" size={18} />
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Please briefly describe your symptoms or reason for visit..."
                      className="w-full bg-slate-50 border-transparent focus:border-teal-600 focus:bg-white focus:ring-0 rounded-2xl py-4 pl-12 pr-4 transition-all resize-none"
                    ></textarea>
                  </div>
                </div>

                <div className="space-y-4">
                  {submitError && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium flex items-center gap-3"
                    >
                      <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse flex-shrink-0" />
                      {submitError}
                    </motion.div>
                  )}

                  <button
                    disabled={isSubmitting || (submitError === '' && !formData.time)}
                    type="submit"
                    id="confirm-booking-btn"
                    className="w-full bg-teal-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-teal-700 transition-all shadow-xl shadow-teal-200 disabled:opacity-70 disabled:cursor-not-allowed group flex items-center justify-center gap-3"
                  >
                    {isSubmitting ? (
                      'Processing Request...'
                    ) : (
                      <>
                        Confirm Appointment Request
                        <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Appointment;
