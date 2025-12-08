import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WhyTwelve from './components/WhyTwelve';
import PricingTiers from './components/PricingTiers';
import Amenities from './components/Amenities';
import Footer from './components/Footer';

const App: React.FC = () => {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: string } | null>(null);

  const toggleWaitlist = () => {
    setIsWaitlistOpen(!isWaitlistOpen);
    if (!isWaitlistOpen) {
      // Small delay to allow render before smooth scroll
      setTimeout(() => {
        const footer = document.getElementById('waitlist-section');
        footer?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handlePlanSelect = (planName: string, price: string) => {
    setSelectedPlan({ name: planName, price });
    
    // Scroll to waitlist section
    setTimeout(() => {
      const footer = document.getElementById('waitlist-section');
      footer?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    // Optional: Store in sessionStorage for checkout/payment flow
    sessionStorage.setItem('selectedPlan', JSON.stringify({ name: planName, price }));
    
    // TODO: Integrate with checkout/payment flow here
    // Example: window.location.href = `/checkout?plan=${encodeURIComponent(planName)}&price=${price}`;
  };

  return (
    <div className="relative min-h-screen text-slate-300 font-sans selection:bg-emerald-500 selection:text-black overflow-x-hidden">
      {/* Fixed Background Image with Fallback */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/gym-background.png), linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
          backgroundColor: '#0f172a', // Fallback color if image fails
        }}
      />
      
      {/* Dark Overlay */}
      <div className="fixed inset-0 bg-black/75" />
      
      {/* Content */}
      <div className="relative z-10">
        <Navbar onJoinClick={toggleWaitlist} />
        <main className="transition-all duration-500 ease-in-out">
          <Hero onJoinClick={toggleWaitlist} />
          <WhyTwelve />
          <PricingTiers onPlanSelect={handlePlanSelect} />
          <Amenities />
        </main>
        <Footer id="waitlist-section" />
      </div>
    </div>
  );
};

export default App;