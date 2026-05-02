import React, { useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { DOCTORS, DEPARTMENTS } from '../constants';
import { Search, Filter, CalendarDays, ExternalLink, Mail, Phone, GraduationCap, Briefcase, ArrowLeft } from 'lucide-react';
import { logActivity } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

const Doctors: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const departmentFilter = searchParams.get('dept');

  const filteredDoctors = useMemo(() => {
    if (!departmentFilter) return DOCTORS;
    return DOCTORS.filter((doc) => doc.departmentId === departmentFilter);
  }, [departmentFilter]);

  return (
    <div className="pt-24 pb-20">
      {/* Header */}
      <section className="bg-teal-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Navigation */}
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-teal-100 hover:text-white font-bold mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            Back to previous page
          </motion.button>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl text-white">
              <h1 className="text-4xl lg:text-5xl font-extrabold mb-4">Our Medical Specialists</h1>
              <p className="text-teal-100 text-lg">
                Meet the world-class medical professionals dedicated to your recovery and well-being.
              </p>
            </div>
            <Link
              to="/book-appointment"
              className="bg-slate-900 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
            >
              Book with Specialist
            </Link>
          </div>
        </div>
      </section>

      {/* Filters & Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Sidebar Filters */}
            <div className="lg:w-64 shrink-0 space-y-8">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Filter size={20} className="text-teal-600" />
                  Departments
                </h3>
                <div className="flex flex-col gap-2">
                  <Link
                    to="/doctors"
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      !departmentFilter ? 'bg-teal-600 text-white shadow-md shadow-teal-200' : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    All Specialties
                  </Link>
                  {DEPARTMENTS.map((dept) => (
                    <Link
                      key={dept.id}
                      to={`/doctors?dept=${dept.id}`}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                        departmentFilter === dept.id ? 'bg-teal-600 text-white shadow-md shadow-teal-200' : 'bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {dept.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-3xl text-white">
                <h4 className="font-bold mb-4">Need Help?</h4>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  Can't find the right specialist for your needs? Our support team is here to guide you.
                </p>
                <a href="tel:+12345678900" className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                  <Phone size={16} /> Call Support
                </a>
              </div>
            </div>

            {/* Doctors Grid */}
            <div className="grow">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {filteredDoctors.map((doc, idx) => {
                  const dept = DEPARTMENTS.find(d => d.id === doc.departmentId);
                  return (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-teal-500/5 transition-all flex flex-col md:flex-row gap-8 group"
                    >
                      <div className="md:w-48 shrink-0">
                        <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-inner">
                          <img
                            src={doc.image}
                            alt={doc.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="mt-4 flex justify-center gap-3">
                          <button className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                            <Mail size={18} />
                          </button>
                          <button className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                            <Phone size={18} />
                          </button>
                        </div>
                      </div>
                      <div className="grow">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="text-teal-600 font-bold text-sm uppercase tracking-wider mb-1">{dept?.name}</p>
                            <h3 className="text-2xl font-bold text-slate-900">{doc.name}</h3>
                          </div>
                          <div className="bg-slate-50 px-3 py-1 rounded-full text-xs font-bold text-slate-500 border border-slate-100">
                            ID: {doc.id}
                          </div>
                        </div>

                        <div className="space-y-4 mb-6">
                          <div className="flex items-center gap-3 text-slate-600 text-sm">
                            <GraduationCap className="text-teal-500" size={18} />
                            <span>{doc.education}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-600 text-sm">
                            <Briefcase className="text-teal-500" size={18} />
                            <span>{doc.experience} Experience</span>
                          </div>
                        </div>

                        <p className="text-slate-600 text-sm leading-relaxed mb-8 line-clamp-2 italic">
                          "{doc.bio}"
                        </p>

                        <Link
                          to={`/book-appointment?doctor=${doc.id}`}
                          onClick={() => user && logActivity(user.uid, 'VIEW_DOCTOR', `Viewed Profile: Dr. ${doc.name}`, { doctorId: doc.id })}
                          className="flex items-center justify-center gap-2 w-full py-4 bg-teal-600 text-white rounded-2xl font-bold hover:bg-teal-700 transition-colors shadow-lg shadow-teal-100"
                        >
                          <CalendarDays size={20} />
                          Book Appointment
                        </Link>
                      </div>
                    </motion.div>
                  );
                })}

                {filteredDoctors.length === 0 && (
                  <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border border-dashed border-slate-300">
                    <p className="text-slate-500 text-lg">No doctors found for this selection.</p>
                    <Link to="/doctors" className="text-blue-600 font-bold hover:underline mt-2 inline-block">View all doctors</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Doctors;
