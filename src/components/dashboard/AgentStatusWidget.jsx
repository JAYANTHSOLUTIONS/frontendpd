import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Brain, Eye, Calendar, ShieldCheck, MessageSquare, Wrench } from 'lucide-react';
import { api, ActivityLog } from '../../services/api';


const baseAgents = [
  { name: 'Master Agent', status: 'active', icon, color: 'text-purple-600', bgColor: 'bg-purple-100' },
  { name: 'Monitoring Agent', status: 'scanning', icon, color: 'text-blue-600', bgColor: 'bg-blue-100', activity: 'Scanning Live Data' },
  { name: 'Diagnosis Agent', status: 'active', icon, color: 'text-green-600', bgColor: 'bg-green-100', activity: 'Analyzing Vehicle Health' },
  { name: 'Scheduling Agent', status: 'optimizing', icon, color: 'text-orange-600', bgColor: 'bg-orange-100', activity: 'Optimizing Slots' },
  { name: 'Customer Engagement Agent', status: 'active', icon, color: 'text-pink-600', bgColor: 'bg-pink-100', activity: 'Managing Interactions' },
  { name: 'Security Agent (UEBA)', status: 'monitoring', icon, color: 'text-red-600', bgColor: 'bg-red-100', activity: 'Monitoring Behavior' },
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
          status: activity.length > 0 ? 'active' : 'idle',
          activity: activity.length > 0 ? `Coordinating ${activity.length} recent events` : 'Waiting for events',
        };
      }

      const recent = activity.find((item) => item.agent.toLowerCase().includes(agent.name.split(' ')[0].toLowerCase()));
      if (!recent) {
        return {
          ...agent,
          status: 'idle',
          activity: 'No recent events',
        };
      }

      return {
        ...agent,
        status: recent.type === 'alert' ? 'blocked' : recent.type === 'warning' ? 'warning' : 'active',
        activity: recent.message,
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
