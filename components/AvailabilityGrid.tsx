import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useAvailabilityData } from '../hooks/useAvailabilityData';
import { formatRelativeTime } from '../utils/timeUtils';
import type { TimeSlot } from '../services/availabilityService';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const AvailabilityGrid: React.FC = () => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });
  const { data, loading, error, lastUpdated, refresh } = useAvailabilityData({
    refreshInterval: 120000, // 2 minutes
    autoRefresh: true,
    useWebSocket: false, // Set to true when WebSocket is configured
  });

  const [timeString, setTimeString] = useState<string>('just now');

  // Update timestamp every 10 seconds
  useEffect(() => {
    if (!lastUpdated) return;

    const updateTime = () => {
      setTimeString(formatRelativeTime(lastUpdated));
    };

    updateTime(); // Initial update
    const interval = setInterval(updateTime, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [lastUpdated]);

  const slots = data?.slots || [];

  return (
    <section 
      ref={ref}
      className="py-12 sm:py-16 md:py-20 lg:py-24 bg-black border-y border-white/5"
    >
      <div className={`max-w-6xl mx-auto px-4 sm:px-6 md:px-8 transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      }`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-10 md:mb-12 gap-4 sm:gap-6">
          <div className="flex-1">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 sm:mb-4">Live Availability</h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-md">
              We cap membership strictly to ensure you never wait for a rack. 
              Real-time slot availability for key lifting hours below.
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 text-emerald-500 text-xs sm:text-sm font-medium">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="hidden sm:inline">Updated </span>
              <span>{timeString}</span>
            </div>
            <button
              onClick={refresh}
              disabled={loading}
              className="p-2 text-emerald-500 hover:text-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-950/30 border border-red-500/30 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 text-sm font-medium">Failed to load availability data</p>
              <p className="text-red-500/70 text-xs mt-1">{error.message}</p>
            </div>
          </div>
        )}

        {loading && !data && (
          <div className="flex justify-center items-center py-12">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        )}

        {!loading && slots.length === 0 && !error && (
          <div className="text-center py-12 text-slate-400">
            No availability data available
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {slots.map((slot, index) => (
            <div 
              key={index}
              className={`
                relative p-4 sm:p-5 md:p-6 border transition-all duration-500 group
                ${slot.status === 'sold-out' ? 'bg-slate-900/30 border-slate-800 opacity-60' : 
                  slot.status === 'waitlist' ? 'bg-slate-900/50 border-amber-900/30' : 
                  'bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-emerald-500/50'}
                ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
              `}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="flex justify-between items-start mb-3 sm:mb-4">
                <div className="flex items-center gap-2 text-slate-300 font-mono text-base sm:text-lg">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                  {slot.time}
                </div>
                <StatusBadge status={slot.status} />
              </div>
              
              <div className="h-2 w-full bg-black rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    slot.status === 'sold-out' ? 'bg-slate-700 w-full' :
                    slot.status === 'waitlist' ? 'bg-amber-600 w-full' :
                    slot.status === 'low' ? 'bg-amber-500 w-[80%]' :
                    'bg-emerald-500 w-[30%]'
                  }`} 
                />
              </div>
              
              <div className="mt-3 flex justify-between items-center text-xs">
                <span className="text-slate-500 uppercase tracking-wider font-semibold">Capacity</span>
                <span className={`font-medium ${
                  slot.status === 'available' ? 'text-emerald-400' : 
                  slot.status === 'low' ? 'text-amber-400' : 'text-slate-400'
                }`}>
                  {slot.label || (slot.status === 'sold-out' ? 'Full' : slot.status === 'waitlist' ? 'Join List' : 'Open')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const StatusBadge: React.FC<{ status: TimeSlot['status'] }> = ({ status }) => {
  switch (status) {
    case 'sold-out':
      return (
        <span className="px-2 py-1 bg-red-950/30 text-red-500 text-xs font-bold uppercase tracking-wider border border-red-900/50 rounded">
          Sold Out
        </span>
      );
    case 'waitlist':
      return (
        <span className="px-2 py-1 bg-amber-950/30 text-amber-500 text-xs font-bold uppercase tracking-wider border border-amber-900/50 rounded flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> Waitlist
        </span>
      );
    case 'low':
      return (
        <span className="px-2 py-1 bg-amber-950/20 text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-900/30 rounded">
          High Demand
        </span>
      );
    case 'available':
      return (
        <span className="px-2 py-1 bg-emerald-950/30 text-emerald-500 text-xs font-bold uppercase tracking-wider border border-emerald-900/50 rounded flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> Open
        </span>
      );
    default:
      return null;
  }
};

export default AvailabilityGrid;