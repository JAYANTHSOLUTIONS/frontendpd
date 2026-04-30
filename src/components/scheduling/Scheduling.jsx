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
        api.getServiceBookings({ limit: 1000 }),
        api.getPendingRecommendations(user?.email).catch(() => []),
      ]);

      if (!mounted) {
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
        label: 'Pending Approvals',
        value: `${pendingRecommendations.length}`,
        detail: 'Recommendations waiting decision',
        icon,
        tone: 'border-blue-200 bg-blue-50 text-blue-900',
      },
      {
        label: "Today's Bookings",
        value: `${todayBookings.length}`,
        detail: 'Scheduled service slots today',
        icon,
        tone: 'border-emerald-200 bg-emerald-50 text-emerald-900',
      },
      {
        label: 'High Risk Fleet',
        value: `${highRiskVehicles}`,
        detail: 'Vehicles with risk score >= 70',
        icon,
        tone: 'border-rose-200 bg-rose-50 text-rose-900',
      },
      {
        label: 'Total Active Fleet',
        value: `${fleet.length}`,
        detail: 'Vehicles connected to scheduler',
        icon,
        tone: 'border-amber-200 bg-amber-50 text-amber-900',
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