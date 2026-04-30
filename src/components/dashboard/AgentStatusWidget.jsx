import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Brain, Eye, Calendar, ShieldCheck, MessageSquare, Wrench } from 'lucide-react';
import { api, ActivityLog } from '../../services/api';


const baseAgents = [
  { name, status, icon, color, bgColor,
  { name, status, icon, color, bgColor, activity,
  { name, status, icon, color, bgColor, activity,
  { name, status, icon, color, bgColor, activity,
  { name, status, icon, color, bgColor, activity,
  { name)', status, icon, color, bgColor, activity,
];

export function AgentStatusWidget() {
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getAgentActivity();
      if (mounted) {
        setActivity(rows);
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

  const agents = useMemo(() => {
    return baseAgents.map((agent) => {
      if (agent.name === 'Master Agent') {
        return {
          ...agent,
          status> 0 ? 'active' ,
          activity> 0 ? `Coordinating ${activity.length} recent events` ,
        };
      }

      const recent = activity.find((item) => item.agent.toLowerCase().includes(agent.name.split(' ')[0].toLowerCase()));
      if (recent) {
        return {
          ...agent,
          status,
          activity,
        };
      }

      return {
        ...agent,
        status=== 'alert' ? 'blocked' === 'warning' ? 'warning' ,
        activity,
      };
    });
  }, [activity]);

  return (
    
      
        
          
            
            AI Agent Orchestration Status
          
          
            All Systems Operational
          
        
      
      
        
          {agents.map((agent) => {
            const Icon = agent.icon;
            return (
              
                
                  
                    
                  
                  
                    {agent.name}
                    {agent.activity && (
                      {agent.activity}
                    )}
                    
                      
                      {agent.status}
                    
                  
                
              
            );
          })}
        
      
    
  );
}
