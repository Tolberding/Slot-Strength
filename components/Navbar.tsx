import React, { useState, useEffect } from 'react';
import { Dumbbell, Menu, X } from 'lucide-react';

interface NavbarProps {
  onJoinClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onJoinClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const handleJoinClick = () => {
    setMobileMenuOpen(false);
    onJoinClick();
  };

  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 border-b border-white/5 ${
          scrolled ? 'bg-black/80 backdrop-blur-md py-3 md:py-4' : 'bg-transparent py-4 md:py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center">
          <div 
            className="flex items-center gap-2 group cursor-pointer" 
            onClick={handleLogoClick}
          >
            <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500 group-hover:rotate-12 transition-transform duration-300" />
            <span className="font-bold tracking-widest text-white text-base sm:text-lg uppercase">
              Slot Strength
            </span>
          </div>

          {/* Desktop Menu */}
          <button
            onClick={onJoinClick}
            className="hidden md:block text-sm font-semibold text-emerald-400 hover:text-emerald-300 tracking-wide uppercase transition-colors"
          >
            Request Access
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-emerald-400 hover:text-emerald-300 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      </div>

      {/* Mobile Menu Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] z-50 bg-black border-l border-white/10 transform transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-6 h-6 text-emerald-500" />
              <span className="font-bold tracking-widest text-white text-lg uppercase">
                Slot Strength
              </span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-slate-400 hover:text-white transition-colors"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-6">
            <button
              onClick={handleJoinClick}
              className="w-full py-4 px-6 bg-emerald-600 text-white font-bold rounded-none uppercase tracking-wider hover:bg-emerald-500 transition-all duration-300 text-center"
            >
              Request Access
            </button>
            
            <div className="pt-6 border-t border-white/10">
              <button
                onClick={handleLogoClick}
                className="w-full text-left py-3 text-slate-300 hover:text-white transition-colors uppercase tracking-wider text-sm"
              >
                Home
              </button>
            </div>
          </nav>

          <div className="mt-auto pt-6 border-t border-white/10">
            <p className="text-xs text-slate-500 uppercase tracking-widest">
              Overland Park
            </p>
            <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
              Private Access
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;