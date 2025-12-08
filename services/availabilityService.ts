export interface TimeSlot {
  time: string;
  status: 'available' | 'low' | 'sold-out' | 'waitlist';
  label?: string;
}

export interface AvailabilityData {
  slots: TimeSlot[];
  lastUpdated: Date;
}

/**
 * Mock API service for availability data
 * Replace this with your actual API endpoint or WebSocket connection
 * 
 * Example API implementation:
 * export const fetchAvailability = async (): Promise<AvailabilityData> => {
 *   const response = await fetch('/api/availability');
 *   if (!response.ok) throw new Error('Failed to fetch availability');
 *   const data = await response.json();
 *   return {
 *     slots: data.slots,
 *     lastUpdated: new Date(data.lastUpdated)
 *   };
 * };
 * 
 * Example WebSocket implementation:
 * export const createAvailabilityWebSocket = (onUpdate: (data: AvailabilityData) => void) => {
 *   const ws = new WebSocket('ws://your-server/availability');
 *   ws.onmessage = (event) => {
 *     const data = JSON.parse(event.data);
 *     onUpdate({
 *       slots: data.slots,
 *       lastUpdated: new Date()
 *     });
 *   };
 *   return ws;
 * };
 */

// Mock data generator with slight randomization to simulate real-time changes
const generateMockSlots = (): TimeSlot[] => {
  const baseSlots: TimeSlot[] = [
    { time: '5:00 AM', status: 'available', label: '2 Spots' },
    { time: '6:00 AM', status: 'sold-out' },
    { time: '7:00 AM', status: 'sold-out' },
    { time: '8:00 AM', status: 'low', label: '1 Spot Left' },
    { time: '9:00 AM', status: 'available' },
    { time: '4:00 PM', status: 'available' },
    { time: '5:00 PM', status: 'waitlist' },
    { time: '6:00 PM', status: 'waitlist' },
    { time: '7:00 PM', status: 'low', label: '1 Spot Left' },
  ];

  // Simulate real-time changes by randomly updating some slots
  return baseSlots.map(slot => {
    // 10% chance to change status on each fetch
    if (Math.random() < 0.1) {
      const statuses: TimeSlot['status'][] = ['available', 'low', 'sold-out', 'waitlist'];
      const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      let label: string | undefined;
      if (newStatus === 'available') {
        label = `${Math.floor(Math.random() * 5) + 1} Spots`;
      } else if (newStatus === 'low') {
        label = '1 Spot Left';
      }

      return { ...slot, status: newStatus, label };
    }
    return slot;
  });
};

/**
 * Fetches availability data from the API
 * Replace this implementation with your actual API call
 */
export const fetchAvailability = async (): Promise<AvailabilityData> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return {
    slots: generateMockSlots(),
    lastUpdated: new Date(),
  };
};

/**
 * Creates a WebSocket connection for real-time updates
 * Replace this with your actual WebSocket implementation
 */
export const createAvailabilityWebSocket = (
  onUpdate: (data: AvailabilityData) => void,
  onError?: (error: Error) => void
): WebSocket | null => {
  // Uncomment and configure when you have a WebSocket endpoint:
  /*
  try {
    const ws = new WebSocket(import.meta.env.VITE_WS_URL || 'ws://localhost:8080/availability');
    
    ws.onopen = () => {
      console.log('WebSocket connected');
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onUpdate({
          slots: data.slots,
          lastUpdated: new Date(),
        });
      } catch (error) {
        onError?.(error as Error);
      }
    };
    
    ws.onerror = (error) => {
      onError?.(new Error('WebSocket error'));
    };
    
    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
    
    return ws;
  } catch (error) {
    onError?.(error as Error);
    return null;
  }
  */
  
  // For now, return null (will fall back to polling)
  return null;
};

