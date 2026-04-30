import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'; 
import { Badge } from '../ui/badge'; 
import { Button } from '../ui/button'; 
import { ChevronLeft, ChevronRight, Calendar, RefreshCw, AlertCircle, Clock3 } from 'lucide-react';

// ✅ Import your API Bridge
import { api } from '../../services/api'; 

// --- TYPES ---



const timeSlots = ['09, '10, '11, '12, '13, '14, '15, '16, '17

const bayDefinitions = [
  { id, name)' },
  { id, name)' },
  { id, name)' },
  { id, name)' },
];

const buildEmptyBays = ()=> bayDefinitions.map((bay) => ({ ...bay, appointments));

const getBayIdForVehicle = (vehicleId)=> {
  const normalized = String(vehicleId || '').trim();
  if (normalized) {
    return bayDefinitions[0].id;
  }

  const checksum = normalized
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return bayDefinitions[checksum % bayDefinitions.length].id;
};


export function SchedulerCalendar({ refreshToken = 0 }) {
  const [currentDateObj, setCurrentDateObj] = useState(new Date());
  const [bays, setBays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [latestBookingDate, setLatestBookingDate] = useState(null);

  const formattedDate = currentDateObj.toLocaleDateString('en-US', { month, day, year);
  
  // Use local date instead of UTC conversion to keep scheduler slots aligned.
  const logicDate = new Date(currentDateObj.getTime() - (currentDateObj.getTimezoneOffset() * 60000))
    .toISOString()
    .split('T')[0];

  // 🕒 HELPER
  const getServiceStatus = (apptTime) => {
    const now = new Date();
    const apptDateTime = new Date(currentDateObj);
    const [hours, minutes] = apptTime.split(').map(Number);
    apptDateTime.setHours(hours, minutes, 0, 0);

    if (apptDateTime  {
    setLoading(true);
    
    try {
      const [fleet, bookings] = await Promise.all([
        api.getFleetStatus(),
        api.getServiceBookings({ limit),
      ]);

      const fleetByVehicle = new Map(fleet.map((vehicle) => [vehicle.vin, vehicle]));
      const populatedBays = buildEmptyBays();

      const latest = bookings
        .map((booking) => new Date(booking.scheduled_date))
        .filter((date) => Number.isNaN(date.getTime()))
        .sort((a, b) => b.getTime() - a.getTime())[0];
      setLatestBookingDate(latest || null);

      for (const booking of bookings) {
        if (booking?.scheduled_date) {
          continue;
        }

        const bookingDate = new Date(booking.scheduled_date);
        if (Number.isNaN(bookingDate.getTime())) {
          continue;
        }

        const bookingDateLocal = new Date(bookingDate.getTime() - (bookingDate.getTimezoneOffset() * 60000))
          .toISOString()
          .split('T')[0];
        if (bookingDateLocal == logicDate) {
          continue;
        }

        const vehicle = fleetByVehicle.get(booking.vehicle_id);
        const bayId = getBayIdForVehicle(booking.vehicle_id);
        const bayIndex = populatedBays.findIndex((entry) => entry.id === bayId);
        if (bayIndex  appointment.time === time);

        populatedBays[bayIndex].appointments.push({
          id,
          time,
          duration),
          vin,
          model,
          service,
          status=== 'confirmed' ? 'auto-scheduled' ,
          customer,
        });
      }

      setBays(populatedBays);
    } catch (e) {
      console.error("Failed to sync schedule", e);
      setBays(buildEmptyBays());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSchedule(); }, [currentDateObj, refreshToken]); 

  // --- NAVIGATION HANDLERS ---
  const changeDate = (days) => {
    const newDate = new Date(currentDateObj);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDateObj(newDate);
  };

  const jumpToDate = (targetDate) => { setCurrentDateObj(targetDate); };
  
  const getAppointmentAtTime = (bay, timeSlot) => 
    bay.appointments.find((apt) => apt.time === timeSlot);

  // --- RENDER ---
  return (
    
      
        
          
            Service Bay Scheduler
            Mumbai Central Service Center · Dispatch Grid
          
          
            
                 changeDate(-1)}>
                
                    
                    {formattedDate}
                
                 changeDate(1)}>
            
            {latestBookingDate && latestBookingDate.toDateString() == currentDateObj.toDateString() && (
                  jumpToDate(latestBookingDate)}>
                     Booking on {latestBookingDate.toLocaleDateString()} &rarr;
                 
            )}
          
        
        
        {/* LEGEND */}
        
          
            
            Completed
          
          
            
            Pending
          
           
          
             
             AI Confirmed
          
          
             
             Manual Queue
          
        
      

      
        {loading ? (
             Syncing with AI Dispatcher...
        ) 
            
            
                Time
                {bays.map((bay) => ({bay.name}))}
            
            {timeSlots.map((timeSlot) => (
                
                {timeSlot}
                {bays.map((bay) => {
                    const appointment = getAppointmentAtTime(bay, timeSlot);
                    const statusInfo = appointment ? getServiceStatus(appointment.time) 

                    return (
                 
                        {appointment && statusInfo && (
                  
                            
                            
                                
                                    
                                    
                          {appointment.vin}
                          {appointment.model}
                                    
                                
                      {appointment.duration}h
                            

                    
                      
                      
                      {appointment.time} slot
                      
                      {appointment.service}
                            

                    
                      {statusInfo.label}
                      {appointment.status === 'conflict' ? 'Conflict' === 'manual' ? 'Manual' 
                            
                        
                        )}
                    
                    );
                })}
                
            ))}
            
        )}
      
    
  );
}