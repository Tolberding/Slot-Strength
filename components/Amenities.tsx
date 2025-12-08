import React from 'react';
import { Dumbbell, Key, Speaker, Disc, Wifi, ShowerHead, Fingerprint, Coffee } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const Amenities: React.FC = () => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });

  const amenities = [
    { icon: Dumbbell, label: 'Rogue Power Racks', desc: '4x Fully outfitted lifting stations' },
    { icon: Disc, label: 'Calibrated Plates', desc: 'Competition spec equipment' },
    { icon: Key, label: 'Keyless Entry', desc: 'Mobile app unlock 24/7' },
    { icon: Speaker, label: 'Sonos System', desc: 'Member controlled audio' },
    { icon: ShowerHead, label: 'Private Showers', desc: 'Luxury bath products provided' },
    { icon: Fingerprint, label: 'Biometric Security', desc: 'Members-only facility access' },
    { icon: Wifi, label: 'Gigabit Wifi', desc: 'Work between sets' },
    { icon: Coffee, label: 'Espresso Bar', desc: 'Complimentary pre-workout fuel' },
  ];

  return (
    <section 
      ref={ref}
      className="py-12 sm:py-16 md:py-20 lg:py-24 bg-zinc-950 border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className={`mb-10 sm:mb-12 md:mb-16 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">The Garage</h2>
          <p className="text-sm sm:text-base text-slate-400">Everything you need. Nothing you don't.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-800 border border-slate-800">
          {amenities.map((item, idx) => (
            <div 
              key={idx} 
              className={`bg-black p-6 sm:p-7 md:p-8 group hover:bg-zinc-900 transition-all duration-500 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
              style={{ transitionDelay: `${idx * 100}ms` }}
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300 group-hover:bg-emerald-900/20">
                <item.icon className="w-5 h-5 sm:w-6 sm:h-6 text-slate-300 group-hover:text-emerald-500 transition-colors" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-2">{item.label}</h3>
              <p className="text-xs sm:text-sm text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Amenities;