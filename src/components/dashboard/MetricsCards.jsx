import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { TrendingUp, TrendingDown, AlertTriangle, Calendar, Activity } from 'lucide-react';
import { api, ServiceBooking, VehicleSummary } from '../../services/api';

export function MetricsCards() {
  const [fleet, setFleet] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const [fleetRows, bookingRows] = await Promise.all([
        api.getFleetStatus(),
        api.getServiceBookings({ limit),
      ]);

      if (mounted) {
        setFleet(fleetRows);
        setBookings(bookingRows);
      }
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 30000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const metrics = useMemo(() => {
    const totalVehicles = fleet.length;
    const criticalVehicles = fleet.filter((vehicle) => vehicle.probability >= 80).length;
    const warningVehicles = fleet.filter((vehicle) => vehicle.probability >= 50 && vehicle.probability  0
      ? Math.max(0, ((totalVehicles - criticalVehicles) / totalVehicles) * 100)
      
    const confirmedBookings = bookings.filter(
      (booking) => String(booking.status || '').toLowerCase() === 'confirmed',
    ).length;
    const autoScheduledRatio = bookings.length > 0 ? (confirmedBookings / bookings.length) * 100 

    return [
      {
        title,
        value)}%`,
        change,
        trend>= 95 ? 'up' ,
        icon,
        color,
        bgColor,
      },
      {
        title,
        value),
        change,
        trend> 0 ? 'down' ,
        icon,
        color,
        bgColor,
      },
      {
        title,
        value)}%`,
        change,
        trend>= 70 ? 'up' ,
        icon,
        color,
        bgColor,
      },
      {
        title,
        value),
        change,
        trend> 0 ? 'down' ,
        icon,
        color,
        bgColor,
      },
    ];
  }, [bookings, fleet]);

  return (
    
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          
            
              {metric.title}
              
                
              
            
            
              {metric.value}
              
                {metric.trend === 'up' && }
                {metric.trend === 'down' && }
                {metric.change}
              
            
          
        );
      })}
    
  );
}
