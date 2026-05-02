import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, Award, Users, ArrowRight, Play, Heart, Baby, Activity, Stethoscope, Landmark as Hospital } from 'lucide-react';
import { DEPARTMENTS } from '../constants';
import ChatBot from '../components/ChatBot';

const Home: React.FC = () => {
  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600"></span>
                </span>
                World Class Healthcare Provider
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
                Your Health Is <br />
                <span className="text-teal-600 underline underline-offset-8 decoration-4">Our Priority.</span>
              </h1>
              <p className="text-lg text-slate-500 max-w-md mb-10 leading-relaxed font-medium">
                Providing exceptional patient-centered care through innovative treatments and highly specialized medical expertise since 1994.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/book-appointment"
                  className="bg-teal-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-teal-700 transition-all shadow-xl shadow-teal-200 flex items-center gap-2 group"
                >
                  Book Appointment
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/about"
                  className="bg-white text-slate-700 px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-50 transition-all border border-slate-200 flex items-center gap-3"
                >
                  <div className="bg-teal-100 p-2 rounded-full text-teal-600">
                    <Play size={16} fill="currentColor" />
                  </div>
                  Our History
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-12 flex items-center gap-8 grayscale opacity-50 overflow-hidden whitespace-nowrap">
                <span className="text-sm font-bold tracking-widest uppercase">Trusted By</span>
                <span className="text-lg font-black italic">MED-TECH</span>
                <span className="text-lg font-black italic">GLOBAL HEALTH</span>
                <span className="text-lg font-black italic">ISO-9001</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-teal-600/5 rounded-3xl blur-3xl"></div>
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://backend.englobecorp.com/sites/default/files/styles/hero_landscape/public/2024-09/englobe-engineering-insight-edmonton-community-health-hub-image3.jpg?h=999f722c&itok=-utg4Mi5"
                  alt="Modern Healthcare Facility"
                  className="w-full h-auto object-cover min-h-[400px]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-white/20">
                    <div className="flex items-center gap-4">
                      <div className="bg-teal-600 p-3 rounded-full text-white">
                        <Users size={24} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">Happy Patients</p>
                        <p className="text-2xl font-bold text-slate-900">50,000 +</p>
                      </div>
                      <div className="ml-auto flex -space-x-3">
                        {[1, 2, 3, 4].map((i) => (
                          <img
                            key={i}
                            src={`https://i.pravatar.cc/150?u=${i}`}
                            className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                            alt="avatar"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-12 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Specialist Doctors', value: '150+', icon: Stethoscope },
              { label: 'Medical Operations', value: '25k+', icon: Activity },
              { label: 'Hospital Rooms', value: '500+', icon: Hospital },
              { label: 'Patient Recoveries', value: '98%', icon: Heart },
            ].map((stat, idx) => (
              <div key={idx} className="text-center group">
                <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-600 mb-3 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  <stat.icon size={24} />
                </div>
                <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
                <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-teal-600 font-bold uppercase tracking-widest text-xs mb-4">Why Choose WeCare</h2>
            <h3 className="text-4xl font-bold text-slate-900 mb-6">Uncompromising Quality in Healthcare</h3>
            <p className="text-slate-500 text-lg">We provide personalized health services designed to meet your individual needs with professional dedication.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Qualified Doctors',
                desc: 'Our medical team consists of board-certified specialists with international experience.',
                icon: Award,
              },
              {
                title: 'Emergency Care',
                desc: 'Round-the-clock emergency services equipped with advanced resuscitation systems.',
                icon: Clock,
              },
              {
                title: 'Advanced Tech',
                desc: 'Using the latest diagnostic equipment and surgical robotics for precise treatment.',
                icon: ShieldCheck,
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-teal-500/5 transition-all"
              >
                <div className="w-14 h-14 bg-teal-100 rounded-2xl flex items-center justify-center text-teal-600 mb-8">
                  <feature.icon size={28} />
                </div>
                <h4 className="font-bold text-slate-900 mb-4">{feature.title}</h4>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Departments Preview */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
            <div className="max-w-xl">
              <h2 className="text-teal-600 font-bold uppercase tracking-widest text-xs mb-4">Our Specialties</h2>
              <h3 className="text-4xl font-bold text-slate-900">Expert Care in Multiple Departments</h3>
            </div>
            <Link
              to="/departments"
              className="text-teal-600 font-bold flex items-center gap-2 hover:gap-3 transition-all border-b-2 border-teal-600 pb-1"
            >
              See All Departments <ArrowRight size={20} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {DEPARTMENTS.slice(0, 3).map((dept) => (
              <div key={dept.id} className="group relative rounded-3xl overflow-hidden aspect-[4/5]">
                <img
                  src={dept.image}
                  alt={dept.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <h4 className="text-2xl font-bold text-white mb-2">{dept.name}</h4>
                  <p className="text-slate-300 text-sm mb-6 line-clamp-2">{dept.description}</p>
                  <Link
                    to="/departments"
                    className="inline-flex items-center gap-2 text-white font-semibold text-sm hover:translate-x-2 transition-transform"
                  >
                    Learn More <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-teal-600 rounded-[3rem] p-12 lg:p-20 text-center relative overflow-hidden shadow-2xl shadow-teal-500/40">
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
              <Activity size={300} />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative z-10"
            >
              <h3 className="text-4xl lg:text-5xl font-bold text-white mb-8">
                Ready to Prioritize Your Health? <br className="hidden md:block" />
                Schedule Your Visit Today.
              </h3>
              <p className="text-teal-100 text-lg mb-10 max-w-2xl mx-auto">
                Join thousands of patients who trust WeCare Hospital for their medical journey.
                Expert doctors and modern facilities are just a click away.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <Link
                  to="/book-appointment"
                  className="w-full sm:w-auto bg-white text-teal-600 px-10 py-5 rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-xl"
                  id="cta-appointment-button"
                >
                  Book Appointment Now
                </Link>
                <Link
                  to="/doctors"
                  className="w-full sm:w-auto bg-slate-900 text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-slate-800 transition-colors"
                >
                  Meet Our Doctors
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      <ChatBot />
    </div>
  );
};

export default Home;
