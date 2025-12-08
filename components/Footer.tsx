import React, { useState } from 'react';
import { ArrowRight, Lock, AlertCircle } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

interface FooterProps {
  id?: string;
}

const Footer: React.FC<FooterProps> = ({ id }) => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      // Get EmailJS configuration from environment variables
      const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
      const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
      const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

      // Debug: Log what we're getting (remove in production)
      console.log('EmailJS Config Check:', {
        hasServiceId: !!serviceId,
        hasTemplateId: !!templateId,
        hasPublicKey: !!publicKey,
      });

      if (!serviceId || !templateId || !publicKey) {
        const missing = [];
        if (!serviceId) missing.push('VITE_EMAILJS_SERVICE_ID');
        if (!templateId) missing.push('VITE_EMAILJS_TEMPLATE_ID');
        if (!publicKey) missing.push('VITE_EMAILJS_PUBLIC_KEY');
        throw new Error(`EmailJS configuration is missing: ${missing.join(', ')}. Please check your .env.local file and restart the dev server.`);
      }

      // Send email using EmailJS
      await emailjs.send(
        serviceId,
        templateId,
        {
          to_email: email,
          user_email: email,
          from_name: 'Slot Strength',
          message: `New waitlist signup from: ${email}`,
          reply_to: email,
        },
        publicKey
      );

      setStatus('success');
      setEmail('');
    } catch (error: any) {
      console.error('EmailJS error:', error);
      setStatus('error');
      
      // Extract error message from EmailJS response
      let errorMsg = 'Failed to submit. Please try again later.';
      
      if (error?.text) {
        // EmailJS returns error text in the response
        errorMsg = error.text;
      } else if (error instanceof Error) {
        errorMsg = error.message;
      } else if (typeof error === 'string') {
        errorMsg = error;
      }
      
      setErrorMessage(errorMsg);
    }
  };

  return (
    <footer 
      id={id} 
      ref={ref}
      className="relative bg-emerald-950 py-12 sm:py-16 md:py-20 lg:py-24 overflow-hidden"
    >
      {/* Texture overlay */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 md:px-8 text-center">
        <div className={`transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <Lock className="w-10 h-10 sm:w-12 sm:h-12 text-emerald-500 mx-auto mb-4 sm:mb-6 opacity-80" />
        </div>
        
        <h2 className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6 transition-all duration-1000 delay-200 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>Secure Your Sanctuary</h2>
        <p className={`text-emerald-200/80 mb-8 sm:mb-10 text-base sm:text-lg transition-all duration-1000 delay-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          We are currently vetting applications for the next intake.
          <br className="hidden sm:inline" /> <span className="sm:hidden"> </span>Limited to 12 Founding Members total.
        </p>

        {status === 'success' ? (
          <div className={`p-6 sm:p-8 bg-black/40 border border-emerald-500/30 rounded-lg max-w-md mx-auto transition-all duration-1000 delay-500 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}>
            <p className="text-lg sm:text-xl text-white font-bold mb-2">You're on the list.</p>
            <p className="text-sm sm:text-base text-emerald-400">We'll contact you if a rack opens up.</p>
            <button 
              onClick={() => setStatus('idle')}
              className="mt-4 sm:mt-6 text-xs sm:text-sm text-slate-400 hover:text-white underline"
            >
              Register another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={`max-w-md mx-auto transition-all duration-1000 delay-500 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}>
            <div className="relative">
              <input 
                type="email" 
                placeholder="enter@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') setStatus('idle');
                }}
                disabled={status === 'loading'}
                className={`w-full bg-black/50 border text-white text-sm sm:text-base px-4 sm:px-6 py-3 sm:py-4 pr-12 sm:pr-14 rounded-lg focus:outline-none focus:ring-1 placeholder:text-slate-500 transition-all disabled:opacity-50 ${
                  status === 'error' 
                    ? 'border-red-500/50 focus:border-red-400 focus:ring-red-400' 
                    : 'border-emerald-500/30 focus:border-emerald-400 focus:ring-emerald-400'
                }`}
              />
              <button 
                type="submit"
                disabled={status === 'loading'}
                className="absolute right-2 top-2 bottom-2 bg-emerald-600 hover:bg-emerald-500 text-white px-3 sm:px-4 md:px-6 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === 'loading' ? '...' : <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
            {status === 'error' && (
              <div className="mt-4 p-3 sm:p-4 bg-red-950/30 border border-red-500/30 rounded-lg flex items-start gap-2 sm:gap-3">
                <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-red-400 text-xs sm:text-sm text-left">{errorMessage}</p>
              </div>
            )}
          </form>
        )}

        <div className={`mt-12 sm:mt-14 md:mt-16 pt-6 sm:pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-emerald-200/40 uppercase tracking-widest transition-all duration-1000 delay-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <p>© 2024 Slot Strength</p>
          <div className="flex gap-4 sm:gap-6">
            <a href="#" className="hover:text-emerald-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Rules</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;