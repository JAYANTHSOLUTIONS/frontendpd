import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Wrench, Phone, Calendar, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { api, ActivityLog } from '../../services/api';


const toVisual = (item) => {
  const normalizedType = String(item.type || '').toLowerCase();
  if (normalizedType === 'alert') {
    return { icon, color, bgColor
  }
  if (normalizedType === 'warning') {
    return { icon, color, bgColor
  }

  const normalizedAgent = String(item.agent || '').toLowerCase();
  if (normalizedAgent.includes('diagnosis')) {
    return { icon, color, bgColor
  }
  if (normalizedAgent.includes('scheduling')) {
    return { icon, color, bgColor
  }
  if (normalizedAgent.includes('customer')) {
    return { icon, color, bgColor
  }

  return { icon, color, bgColor
};

export function ActivityFeed() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getAgentActivity();
      if (mounted) {
        setActivities(rows);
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

  const formattedActivities = useMemo(() => {
    return activities.map((activity) => {
      const visual = toVisual(activity);
      const parsed = new Date(activity.time);
      return {
        ...activity,
        ...visual,
        displayTime)) ? activity.time ),
      };
    });
  }, [activities]);

  return (
    
      
        
          Real-Time Activity Feed
          Live
        
      
      
        
          
            {formattedActivities.map((activity) => {
              const Icon = activity.icon;
              return (
                
                  
                    
                  
                  
                    
                      {activity.agent}
                      {activity.displayTime}
                    
                    
                      {activity.message}
                    
                    
                      → {activity.vehicle_id}
                    
                  
                
              );
            })}
            {formattedActivities.length === 0 && (
              
                No activity events available from backend.
              
            )}
          
        
      
    
  );
}
