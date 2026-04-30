import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { api, ActivityLog } from '../../services/api';

const toStatus = (type: ActivityLog['type']): 'success' | 'warning' | 'blocked' => {
  if (type === 'alert') {
    return 'blocked';
  }
  if (type === 'warning') {
    return 'warning';
  }
  return 'success';
};

const formatTime = (value): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleTimeString();
};

export function AgentBehaviorLog() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getAgentActivity();
      if (mounted) {
        setLogs(rows);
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

  return (
    
      
        
          Agent API Activity Log
          
            Real-time Monitoring
          
        
      
      
        
          
            {logs.map((log) => (
              (() => {
                const status = toStatus(log.type);
                return (
              
                {formatTime(log.time)}
                
                  {status === 'success' && }
                  {status === 'blocked' && }
                  {status === 'warning' && }
                
                {log.agent}
                {log.message}
                
                  {status.toUpperCase()}
                
                • {log.vehicle_id}
              
                );
              })()
            ))}
            {logs.length === 0 && (
              No activity logs are available yet.
            )}
          
        
      
    
  );
}
