import React from 'react';
import { motion } from 'motion/react';
import { Target, Eye, Microscope, ShieldCheck, HeartPulse, History } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="pt-24 pb-20">
      {/* Page Header */}
      <section className="bg-teal-600 py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <HeartPulse size={400} className="text-white absolute -bottom-20 -right-20" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">About WeCare Hospital</h1>
          <p className="text-teal-100 text-lg max-w-2xl">
            Established in 1994, WeCare Hospital has been at the forefront of medical innovation for three decades.
          </p>
        </div>
      </section>

      {/* Our Mission & Vision */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="flex gap-6">
                <div className="bg-teal-100 p-4 rounded-2xl text-teal-600 shrink-0 h-fit">
                  <Target size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-3">Our Mission</h3>
                  <p className="text-slate-600 leading-relaxed">
                    To provide exceptional patient-centered care with precision, compassion, and innovation. We strive to be the regional leader in medical excellence and patient safety.
                  </p>
                </div>
              </div>

              <div className="flex gap-6">
                <div className="bg-teal-100 p-4 rounded-2xl text-teal-600 shrink-0 h-fit">
                  <Eye size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-3">Our Vision</h3>
                  <p className="text-slate-600 leading-relaxed">
                    To transform the landscape of healthcare through community engagement, pioneering research, and a commitment to affordable health for all.
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800"
                alt="Hospital Interior"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="py-24 bg-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-block p-3 rounded-2xl bg-white text-blue-600 shadow-sm mb-4">
              <History size={24} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Our Distinguished Journey</h2>
          </div>

          <div className="max-w-4xl mx-auto space-y-12">
            {[
              { year: '1994', title: 'Foundation', desc: 'Started as a small clinic with 10 beds and 5 doctors.' },
              { year: '2005', title: 'Major Expansion', desc: 'Inaugurated our 200-bed main facility with advanced Cardiology wing.' },
              { year: '2012', title: 'Research Center', desc: 'Established the WeCare Medical Research Institute for oncology.' },
              { year: '2020', title: 'Global Recognition', desc: 'Ranked top 10 in the country for patient satisfaction and safety.' },
              { year: 'Present', title: 'Digital Transformation', desc: 'Implementing AI-driven diagnostics and telemedicine services.' },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-8 group">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold shrink-0 z-10 shadow-lg group-hover:scale-110 transition-transform">
                    {idx + 1}
                  </div>
                  {idx !== 4 && <div className="w-1 h-full bg-teal-200 -mt-1 mb-[-2rem] z-0"></div>}
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grow group-hover:shadow-md transition-shadow">
                  <span className="text-teal-600 font-bold text-lg">{item.year}</span>
                  <h4 className="text-xl font-bold text-slate-900 mt-1 mb-2">{item.title}</h4>
                  <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Core Values</h2>
            <p className="text-slate-600">The principles that guide our everyday interactions with patients and colleagues.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: 'Excellence', desc: 'Striving for the highest quality in everything we do.', icon: Microscope },
              { title: 'Compassion', desc: 'Treating patients like family with empathy and kindness.', icon: HeartPulse },
              { title: 'Integrity', desc: 'Acting with honesty, ethics, and transparency.', icon: ShieldCheck },
              { title: 'Innovation', desc: 'Continuous learning and embracing new technologies.', icon: Target },
            ].map((value, idx) => (
              <div key={idx} className="text-center p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-blue-50 transition-colors">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mx-auto mb-6">
                  <value.icon size={32} />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{value.title}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
