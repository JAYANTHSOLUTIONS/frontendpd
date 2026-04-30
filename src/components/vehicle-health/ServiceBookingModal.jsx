import { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Clock3, X } from 'lucide-react';

import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { useAuth } from '../../context/AuthContext';
import { api, SchedulingRecommendationResult } from '../../services/api';


const formatSlot = (value?: string): string => {
  if (!value) {
    return 'Unavailable';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleString();
};

export function ServiceBookingModal({ vehicleId, onClose, onSuccess }: ServiceBookingModalProps) {
  const { user } = useAuth();

  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [recipient, setRecipient] = useState('maintenance.manager@fleet.local');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const recommendation = result?.recommendation;
  const canMakeDecision = recommendation?.status === 'recommended';
  const confirmationMethod = String(
    recommendation?.customer_confirmation_method ||
      (result?.email_confirmation ? 'email' : result?.sms_confirmation ? 'sms' : ''),
  )
    .trim()
    .toLowerCase();
  const confirmationChannel =
    confirmationMethod === 'email' ? 'email' : confirmationMethod === 'sms' ? 'SMS' : 'customer';
  const confirmationAction =
    confirmationMethod === 'email'
      ? 'clicks YES in the confirmation email'
      : confirmationMethod === 'sms'
      ? 'replies YES by SMS'
      : 'confirms the request';

  const suggestedBy = useMemo(() => {
    return user?.email || 'vehicle-health-ui';
  }, [user?.email]);

  const createRecommendation = async () => {
    if (!date) {
      setErrorMessage('Please pick a date before requesting recommendation.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await api.createSchedulingRecommendation({
        vehicleId,
        serviceDate: date,
        notes,
        priority: 'high',
        suggestedBy,
        recipient,
      });
      setResult(response);
      onSuccess();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to create recommendation');
    } finally {
      setLoading(false);
    }
  };

  const decideRecommendation = async (action: 'approve' | 'reject') => {
    if (!recommendation) {
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const response =
        action === 'approve'
          ? await api.approveRecommendation(recommendation.recommendation_id, user?.email, notes)
          : await api.rejectRecommendation(recommendation.recommendation_id, user?.email, notes);

      setResult(response);
      onSuccess();

      if (response.status === 'booked') {
        window.setTimeout(() => {
          onClose();
        }, 1600);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to submit decision');
    } finally {
      setLoading(false);
    }
  };

  return (
    
      
        
          Service Slot Recommendation
          
            
          
        

        
          
            Preparing recommendation for {vehicleId}. This creates an approval alert before booking.
          

          {!recommendation ? (
            <>
              
                Target Service Date
                
                  
                   setDate(event.target.value)}
                  />
                
              

              
                Approval Recipient
                 setRecipient(event.target.value)}
                  placeholder="manager@company.com"
                />
              

              
                Maintenance Notes
                 setNotes(event.target.value)}
                />
              

               void createRecommendation()}
                disabled={loading}
              >
                {loading ? 'Creating Recommendation...' : 'Send Approval Alert'}
              
            
          ) : (
            
              
                Recommendation Created
                
                  {recommendation.recommendation_id} for {recommendation.vehicle_id}
                
              

              
                
                  Suggested slot: {formatSlot(recommendation.recommended_start)}
                
                
                  Duration: {recommendation.estimated_duration_hours}h
                
                
                  Priority: {String(recommendation.priority || 'medium').toUpperCase()}
                
                
                  Status: {String(result?.status || recommendation.status).toUpperCase()}
                
              

              {result?.status === 'booked' ? (
                
                  
                    
                    Booking Confirmed
                  
                  Booking ID: {result.booking_id}
                
              ) : result?.status === 'conflict' ? (
                
                  
                    
                    Slot conflict detected
                  
                  {result.alternative_start && (
                    Alternative: {formatSlot(result.alternative_start)}
                  )}
                
              ) : result?.status === 'pending_customer_confirmation' ? (
                
                  
                    
                    Waiting for customer {confirmationChannel} confirmation
                  
                  
                    Booking will be created only after customer {confirmationAction}.
                  
                
              ) : (
                
                  
                    
                    Alert sent. Waiting for approval.
                  
                  Approvers can act from the Scheduling Approval Inbox.
                
              )}

              {canMakeDecision ? (
                
                   void decideRecommendation('approve')}
                  >
                    Approve Now
                  
                   void decideRecommendation('reject')}
                  >
                    Reject
                  
                
              ) : (
                
                  Close
                
              )}
            
          )}

          {errorMessage && (
            
              {errorMessage}
            
          )}
        
      
    
  );
}
