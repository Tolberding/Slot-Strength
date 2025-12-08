import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

interface HeroProps {
  onJoinClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onJoinClick }) => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2, triggerOnce: true });

  return (
    <section 
      ref={ref}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16 sm:pt-20"
    >
      {/* Gym Background Image with Fallback */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/gym-background.png), linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
          backgroundColor: '#0f172a', // Fallback color if image fails
        }}
      />
      
      {/* Dark Overlay for Text Readability */}
      <div className="absolute inset-0 bg-black/70" />
      
      {/* Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/80" />
      
      {/* Abstract Background Elements - Subtle accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[600px] sm:h-[800px] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className={`relative z-10 max-w-5xl mx-auto px-4 sm:px-6 md:px-8 text-center transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}>
        <div className={`inline-block mb-4 sm:mb-6 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-slate-900/50 border border-emerald-500/20 text-emerald-400 text-[10px] sm:text-xs font-bold tracking-widest uppercase transition-all duration-700 delay-100 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        }`}>
          Overland Park • Private Access
        </div>
        
        <h1 className={`text-4xl sm:text-5xl md:text-7xl lg:text-9xl font-extrabold text-white tracking-tighter mb-6 sm:mb-8 leading-[0.9] transition-all duration-1000 delay-200 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          THE GYM IS <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500">
            NEVER FULL.
          </span>
        </h1>
        
        <p className={`max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-slate-400 mb-8 sm:mb-12 leading-relaxed px-2 sm:px-0 transition-all duration-1000 delay-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          A private, 4-person micro-gym. Guaranteed racks. Zero waiting. 
          <span className="text-white font-medium block mt-2">24/7 Access for Founding Members.</span>
        </p>

        <div className={`transition-all duration-1000 delay-500 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <button 
            onClick={onJoinClick}
            className="group relative inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-emerald-600 text-white text-sm sm:text-base font-bold rounded-none uppercase tracking-wider hover:bg-emerald-500 transition-all duration-300"
          >
            Request Access
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
            
            <div className="absolute inset-0 border border-white/20 -m-1 pointer-events-none group-hover:m-0 transition-all duration-300 opacity-0 group-hover:opacity-100" />
          </button>
        </div>

        <div className={`mt-12 sm:mt-16 md:mt-20 flex flex-wrap justify-center items-center gap-4 sm:gap-8 md:gap-12 text-slate-600 text-xs sm:text-sm font-semibold tracking-widest uppercase transition-all duration-1000 delay-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <span>No Crowds</span>
          <span className="w-1 h-1 bg-slate-700 rounded-full hidden sm:inline" />
          <span>No Influencers</span>
          <span className="w-1 h-1 bg-slate-700 rounded-full hidden sm:inline" />
          <span>Pure Iron</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;