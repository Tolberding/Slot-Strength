import React from 'react';
import { Check } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

interface PricingTiersProps {
  onPlanSelect?: (planName: string, price: string) => void;
}

const PricingTiers: React.FC<PricingTiersProps> = ({ onPlanSelect }) => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });

  return (
    <section 
      ref={ref}
      className="py-12 sm:py-16 md:py-20 lg:py-24 bg-black relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6 px-2 sm:px-0">Choose Your Time. Own Your Rack.</h2>
          <p className="text-sm sm:text-base text-slate-400 px-4 sm:px-0">Membership is strictly limited. No contracts, just commitment.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
          {/* Card 1 */}
          <PricingCard 
            title="Sunrise Squad"
            price="$300"
            subtitle="6AM - 8AM Reserved"
            features={[
              "Guaranteed Rack Mon-Fri",
              "Weekend Draft Access",
              "Personal Storage Locker",
              "Access to Recovery Lounge"
            ]}
            highlight={true}
            onSelect={onPlanSelect}
            isVisible={isVisible}
            delay={200}
          />

           {/* Card 3 (Moved to middle visually for desktop flow or kept distinct) */}
           <PricingCard 
            title="The Flex"
            price="$225"
            subtitle="Mid-Day Access"
            features={[
              "10AM - 3PM Access Window",
              "Weekend Draft Access",
              "Shared Storage",
              "Wifi & Workstation Access"
            ]}
            onSelect={onPlanSelect}
            isVisible={isVisible}
            delay={400}
          />

          {/* Card 2 */}
          <PricingCard 
            title="Sunset Squad"
            price="$300"
            subtitle="5PM - 7PM Reserved"
            features={[
              "Guaranteed Rack Mon-Fri",
              "Weekend Draft Access",
              "Personal Storage Locker",
              "Sonos Playlist Control"
            ]}
            highlight={true}
            onSelect={onPlanSelect}
            isVisible={isVisible}
            delay={600}
          />
        </div>
      </div>
    </section>
  );
};

interface PricingCardProps {
  title: string;
  price: string;
  subtitle: string;
  features: string[];
  highlight?: boolean;
  onSelect?: (planName: string, price: string) => void;
  isVisible?: boolean;
  delay?: number;
}

const PricingCard: React.FC<PricingCardProps> = ({ title, price, subtitle, features, highlight, onSelect, isVisible = false, delay = 0 }) => {
  const handleSelect = () => {
    if (onSelect) {
      onSelect(title, price);
    }
  };

  return (
    <div 
      className={`
        relative p-6 sm:p-7 md:p-8 border backdrop-blur-sm transition-all duration-700 hover:-translate-y-2
        ${highlight 
          ? 'bg-slate-900/80 border-emerald-500/30 shadow-[0_0_50px_-12px_rgba(16,185,129,0.2)]' 
          : 'bg-slate-900/40 border-slate-800'
        }
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}
      `}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 sm:px-4 py-1 bg-emerald-600 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-full">
          Most Popular
        </div>
      )}

      <div className="mb-6 sm:mb-8">
        <h3 className="text-lg sm:text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-emerald-400 text-xs sm:text-sm font-semibold uppercase tracking-wide mb-4 sm:mb-6">{subtitle}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl sm:text-4xl font-bold text-white">{price}</span>
          <span className="text-slate-500 text-sm sm:text-base">/mo</span>
        </div>
      </div>

      <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-2 sm:gap-3 text-slate-300 text-xs sm:text-sm">
            <Check className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button 
        onClick={handleSelect}
        className={`
          w-full py-2.5 sm:py-3 px-4 font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors
          ${highlight 
            ? 'bg-white text-black hover:bg-emerald-500 hover:text-white' 
            : 'bg-transparent border border-slate-700 text-white hover:border-emerald-500 hover:text-emerald-500'
          }
        `}
      >
        Select Plan
      </button>
    </div>
  );
};

export default PricingTiers;