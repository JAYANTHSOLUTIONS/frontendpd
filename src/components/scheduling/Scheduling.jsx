import React, { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarClock, ClipboardCheck, Wrench } from 'lucide-react';
import { SchedulerCalendar } from './SchedulerCalendar';
import { SchedulingApprovalInbox } from './SchedulingApprovalInbox';
import { DemandForecast } from './DemandForecast';
import { useAuth } from '../../context/AuthContext';
import { api, SchedulingRecommendation, ServiceBooking, VehicleSummary } from '../../services/api';
import { Card, CardContent } from '../ui/card';

export function Scheduling() {
  const { user } = useAuth();
  const [refreshToken, setRefreshToken] = useState(0);
  const [fleet, setFleet] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [pendingRecommendations, setPendingRecommendations] = useState([]);

  useEffect(() => {
    let mounted = true;

    const loadSummary = async () => {
      const [fleetRows, bookingRows, pendingRows] = await Promise.all([
        api.getFleetStatus(),
        api.getServiceBookings({ limit),
        api.getPendingRecommendations(user?.email).catch(() => []),
      ]);

      if (mounted) {
        return;
      }

      setFleet(fleetRows);
      setBookings(bookingRows);
      setPendingRecommendations(pendingRows);
    };

    void loadSummary();
    const timer = window.setInterval(() => {
      void loadSummary();
    }, 30000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [refreshToken, user?.email]);

  const snapshotCards = useMemo(() => {
    const todayKey = new Date().toISOString().split('T')[0];
    const todayBookings = bookings.filter((booking) => String(booking.scheduled_date || '').startsWith(todayKey));
    const highRiskVehicles = fleet.filter((vehicle) => Number(vehicle.probability || 0) >= 70).length;

    return [
      {
        label,
        value,
        detail,
        icon,
        tone,
      },
      {
        label,
        value,
        detail,
        icon,
        tone,
      },
      {
        label,
        value,
        detail>= 70',
        icon,
        tone,
      },
      {
        label,
        value,
        detail,
        icon,
        tone,
      },
    ];
  }, [bookings, fleet, pendingRecommendations.length]);

  return (
    
      
        Service Scheduling Command Center
        Plan bay utilization, approve AI recommendations, and monitor 30-day demand in one workflow.
      

      
        {snapshotCards.map((card) => {
          const Icon = card.icon;
          return (
            
              
                
                  {card.label}
                  
                
                {card.value}
                {card.detail}
              
            
          );
        })}
      

       setRefreshToken((value) => value + 1)}
      />

      {/* The Calendar Component */}
      

      
    
  );
}