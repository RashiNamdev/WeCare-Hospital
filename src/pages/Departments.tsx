import React from 'react';
import { motion } from 'motion/react';
import { DEPARTMENTS } from '../constants';
import { ChevronRight, Heart, Baby, Activity, Stethoscope, Microscope, Bone, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const iconMap: { [key: string]: any } = {
  Heart,
  Baby,
  Activity,
  Stethoscope,
  Microscope,
  Bone,
};

const Departments: React.FC = () => {
  return (
    <div className="pt-24 pb-20">
      {/* Header */}
      <section className="bg-slate-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">Medical Departments</h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              We offer a wide range of specialized medical services, each led by dedicated professionals and equipped with advanced diagnostic tools.
            </p>
          </div>
        </div>
      </section>

      {/* Departments Grid */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {DEPARTMENTS.map((dept, idx) => {
              const IconComponent = iconMap[dept.icon] || Activity;
              return (
                <motion.div
                  key={dept.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-teal-500/10 transition-all group flex flex-col h-full"
                >
                  <div className="aspect-video relative overflow-hidden">
                    <img
                      src={dept.image}
                      alt={dept.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm p-3 rounded-2xl text-teal-600 shadow-sm">
                      <IconComponent size={24} />
                    </div>
                  </div>
                  <div className="p-8 flex flex-col grow">
                    <h3 className="text-2xl font-bold text-slate-900 mb-4">{dept.name}</h3>
                    <p className="text-slate-600 mb-8 leading-relaxed grow">{dept.description}</p>
                    <div className="flex flex-col gap-4 mt-auto">
                      <Link
                        to={`/doctors?dept=${dept.id}`}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group/link hover:bg-teal-600 transition-colors"
                      >
                        <span className="text-sm font-bold text-slate-900 group-hover/link:text-white transition-colors">See Specialists</span>
                        <ChevronRight className="text-teal-600 group-hover/link:text-white transition-all transform group-hover/link:translate-x-1" size={20} />
                      </Link>
                      <Link
                        to="/book-appointment"
                        className="text-teal-600 font-bold text-sm flex items-center gap-2 hover:gap-3 transition-all"
                      >
                        Schedule Online <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Our Care */}
      <section className="py-24 bg-teal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[3rem] p-12 lg:p-20 shadow-xl border border-teal-100 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Comprehensive Diagnostic Services</h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                Beyond specialized treatments, WeCare Hospital provides a full suite of diagnostic testing, including MRI, CT Scans, Pathology, and more. Our integrated approach ensures that all your health needs are handled in one place.
              </p>
              <ul className="space-y-4">
                {[
                  '24/7 Immediate Lab Results',
                  'Board Certified Radiologists',
                  'Advanced Robotic Surgery Centers',
                  'Dedicated Patient Navigation Team',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-900 font-medium">
                    <div className="bg-teal-100 text-teal-600 p-1 rounded-full"><ChevronRight size={16} /></div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img src="https://www.peerlesshospital.com/guwahati/images/services/diagnostic-services.webp" className="rounded-3xl shadow-md h-64 w-full object-cover mt-8" alt="Lab" referrerPolicy="no-referrer" />
              <img src="https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?auto=format&fit=crop&q=80&w=400" className="rounded-3xl shadow-md h-64 w-full object-cover" alt="Scan" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Departments;
