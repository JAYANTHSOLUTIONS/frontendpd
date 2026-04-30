import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'; // ✅ Fixed path
import { Badge } from '../ui/badge'; // ✅ Fixed path
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { api, ServiceBooking } from '../../services/api';


const DAILY_CAPACITY = 16;

const toDayKey = (value): string => {
  const clone = new Date(value.getTime() - (value.getTimezoneOffset() * 60000));
  return clone.toISOString().split('T')[0];
};

const buildForecastSeries = (bookings: ServiceBooking[]): ForecastPoint[] => {
  const now = new Date();
  const demandByDay = new Map();

  bookings.forEach((booking) => {
    const scheduled = new Date(booking.scheduled_date);
    if (Number.isNaN(scheduled.getTime())) {
      return;
    }

    const key = toDayKey(scheduled);
    demandByDay.set(key, (demandByDay.get(key) || 0) + 1);
  });

  return Array.from({ length: 30 }).map((_, index) => {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() + index);

    const key = toDayKey(day);
    const demand = demandByDay.get(key) || 0;
    const dateLabel = day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return {
      date: dateLabel,
      demand,
      capacity,
      actual: index === 0 ? demand : null,
    };
  });
};

export function DemandForecast() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getServiceBookings({ limit: 1000 });
      if (mounted) {
        setBookings(rows);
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

  const forecastData = useMemo(() => buildForecastSeries(bookings), [bookings]);
  const overCapacityDays = forecastData.filter((d) => d.demand > d.capacity).length;
  const today = forecastData[0] || { demand: 0, capacity: DAILY_CAPACITY };
  const peak = forecastData.reduce(
    (current, entry) => (entry.demand > current.demand ? entry : current),
    forecastData[0] || { date: 'N/A', demand: 0 },
  );
  const autoScheduledRate = bookings.length > 0
    ? Math.round(
        (bookings.filter((booking) => String(booking.status || '').toLowerCase() === 'confirmed').length /
          bookings.length) *
          100,
      )
    : 0;

  return (
    
      
        
          
            Demand vs Capacity (Next 30 Days)
            
              Decision support for workload balancing and staffing.
            
          
          
            
              Capacity Alert
              
                
                {overCapacityDays} days over capacity
              
            
            
              AI Forecast Active
            
          
        
      
      
        
          
            
              
                
                
              
              
                
                
              
            
            
            
            
            
            
            
            
            {forecastData[0].actual && ()}
          
        
        
        {/* KPI Summary */}
        
          
            Today's Demand
            {today.demand}
            
              {Math.min(999, Math.round((today.demand / Math.max(1, today.capacity)) * 100))}% of capacity
            
          
          
            Peak Day ({peak.date})
            {peak.demand}
            
              {Math.min(999, Math.round((peak.demand / Math.max(1, DAILY_CAPACITY)) * 100))}% of capacity
            
          
          
            Current Capacity
            {DAILY_CAPACITY}
            per day
          
          
            Auto-Scheduled
            {autoScheduledRate}%
            confirmed booking ratio
          
        
      
    
  );
}