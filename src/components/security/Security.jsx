import { useEffect, useMemo, useState } from 'react';
import { AgentBehaviorLog } from './AgentBehaviorLog';
import { AnomalyAlerts } from './AnomalyAlerts';
import { SecurityMetrics } from './SecurityMetrics';
import { CustomerInteractionModal, InteractionData } from './CustomerInteractionModal';
import { Button } from '../ui/button';
import { MessageSquare } from 'lucide-react';
import { api, VehicleSummary } from '../../services/api';

export function Security() {
  const [showInteractionModal, setShowInteractionModal] = useState(false);
  const [fleet, setFleet] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getFleetStatus();
      if (mounted) {
        setFleet(rows);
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

  const interactionData = useMemo(() => {
    const candidate = fleet.find((vehicle) =>
      Array.isArray(vehicle.voice_transcript) && vehicle.voice_transcript.length > 0,
    );

    if (!candidate || !candidate.voice_transcript?.length) {
      return null;
    }

    return {
      customerName: 'Customer',
      vin: candidate.vin,
      duration: `${candidate.voice_transcript.length} turns`,
      scheduledDate: candidate.scheduled_date
        ? new Date(candidate.scheduled_date).toLocaleString()
        : 'Not scheduled',
      transcript: candidate.voice_transcript.map((entry, index) => ({
        id: index + 1,
        speaker: String(entry.role || '').toLowerCase().includes('user') ? 'Customer' : 'AI Agent',
        text: entry.content,
        time: `${index + 1}`,
      })),
      audio_url: null,
      customerSentiment: candidate.probability > 80 ? 'Risk sensitive' : 'Neutral',
      channel: 'Voice Transcript',
      status: 'success',
    };
  }, [fleet]);

  return (
    
      
        
        
            Security & UEBA Command Center
            Monitor AI behavior anomalies, triage incidents, and preserve audit evidence.
        
        
      

      

      
        
          
        
        
          
        
      

      
         setShowInteractionModal(true)}>
          
          View Customer Interaction
        
      

      {/* Customer Interaction Modal */}
      {showInteractionModal && (
         setShowInteractionModal(false)}
          data={interactionData}
        />
      )}
    
  );
}
