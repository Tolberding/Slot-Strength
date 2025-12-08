import React from 'react';
import { CheckCircle2, Clock, Users, Shield, Zap, Lock } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const WhyTwelve: React.FC = () => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });

  const features = [
    {
      icon: CheckCircle2,
      title: 'Guaranteed Equipment',
      description: 'No waiting. No sharing. Your rack, your time. The 3:1 ratio ensures your equipment is always available.',
      color: 'emerald'
    },
    {
      icon: Clock,
      title: '24/7 Access',
      description: 'Train on your schedule, not the gym\'s. Keyless entry means you work out when it works for you.',
      color: 'emerald'
    },
    {
      icon: Users,
      title: 'Zero Distractions',
      description: 'No crowds. No influencers. No tourists. Just 12 serious lifters focused on the work.',
      color: 'emerald'
    },
    {
      icon: Shield,
      title: 'Premium Equipment',
      description: 'Rogue racks. Competition plates. Pro-grade everything. You train with the best, always.',
      color: 'emerald'
    },
    {
      icon: Zap,
      title: 'Private Community',
      description: '12 founding members. A curated group of committed lifters. Quality over quantity.',
      color: 'emerald'
    },
    {
      icon: Lock,
      title: 'No Contracts',
      description: 'Commitment, not contracts. Join when you\'re ready. Leave when you need to. Simple.',
      color: 'emerald'
    }
  ];

  return (
    <section 
      ref={ref}
      className="py-12 sm:py-16 md:py-20 lg:py-24 bg-black border-y border-white/5"
    >
      <div className={`max-w-6xl mx-auto px-4 sm:px-6 md:px-8 transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      }`}>
        {/* Top: Headline + Explanation */}
        <div className={`text-center mb-12 sm:mb-16 md:mb-20 transition-all duration-1000 delay-100 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 sm:mb-6">
            The Math That <span className="text-emerald-500">Guarantees</span> Your Rack
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            12 Founding Members. 4 Power Racks. Zero Waiting. Always.
          </p>
          
          {/* Visual Breakdown */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-10">
            <div className="flex flex-col items-center">
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-2">4</div>
              <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider">Power Racks</div>
            </div>
            <div className="text-2xl sm:text-3xl text-slate-600">÷</div>
            <div className="flex flex-col items-center">
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-2">12</div>
              <div className="text-xs sm:text-sm text-slate-500 uppercase tracking-wider">Members Max</div>
            </div>
            <div className="text-2xl sm:text-3xl text-slate-600">=</div>
            <div className="flex flex-col items-center">
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-emerald-500 mb-2">3:1</div>
              <div className="text-xs sm:text-sm text-emerald-400 uppercase tracking-wider font-semibold">Ratio</div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto">
            We cap membership at 12 to ensure a 3:1 equipment-to-member ratio. 
            This means even during peak hours, you'll never wait for a rack. 
            Your time. Your rack. Guaranteed.
          </p>
        </div>

        {/* Middle: Feature Cards Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-12 sm:mb-16 transition-all duration-1000 delay-200 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative p-6 sm:p-7 md:p-8 bg-slate-900/50 border border-slate-800 hover:border-emerald-500/50 transition-all duration-500 hover:-translate-y-1"
              style={{ transitionDelay: `${(index * 100) + 300}ms` }}
            >
              <div className="mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-800 rounded-lg flex items-center justify-center mb-4 group-hover:bg-emerald-900/20 group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="w-6 h-6 sm:w-7 sm:h-7 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom: CTA/Urgency */}
        <div className={`text-center transition-all duration-1000 delay-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <div className="inline-block px-4 sm:px-6 py-2 sm:py-3 bg-emerald-950/30 border border-emerald-500/30 rounded-lg mb-6 sm:mb-8">
            <p className="text-sm sm:text-base text-emerald-400 font-semibold uppercase tracking-wider">
              Limited to 12 Founding Members
            </p>
          </div>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
            Join an exclusive community of serious lifters. 
            No crowds. No waiting. Just pure, focused training.
          </p>
        </div>
      </div>
    </section>
  );
};

export default WhyTwelve;

