import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BellRing, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import {
  api,
  SchedulingRecommendation,
  SchedulingRecommendationResult,
} from '../../services/api';
import { stream } from '../../services/stream';


const PRIORITY_CLASS: Record = {
  critical: 'bg-rose-100 text-rose-800 border-rose-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  medium: 'bg-amber-100 text-amber-800 border-amber-200',
  low: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const STATUS_CLASS: Record = {
  recommended: 'bg-slate-100 text-slate-800 border-slate-200',
  booked: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  pending_customer_confirmation: 'bg-blue-100 text-blue-800 border-blue-200',
  customer_declined: 'bg-rose-100 text-rose-800 border-rose-200',
  conflict: 'bg-amber-100 text-amber-800 border-amber-200',
  rejected: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

const formatDateTime = (value?: string): string => {
  if (!value) {
    return 'Unavailable';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
};

const toPriorityClass = (priority?: string): string => {
  const normalized = String(priority || 'medium').toLowerCase();
  return PRIORITY_CLASS[normalized] || PRIORITY_CLASS.medium;
};

const formatConfirmationChannel = (method?: string): string => {
  const normalized = String(method || '').trim().toLowerCase();
  if (normalized === 'email') {
    return 'email';
  }
  if (normalized === 'sms') {
    return 'SMS';
  }
  return 'customer';
};

export function SchedulingApprovalInbox({
  defaultApprover,
  onDecisionComplete,
}: SchedulingApprovalInboxProps) {
  const [approverEmail, setApproverEmail] = useState(defaultApprover || '');
  const [recommendations, setRecommendations] = useState([]);
  const [notesByRecommendation, setNotesByRecommendation] = useState>({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const hasRecommendations = recommendations.length > 0;

  const loadPendingRecommendations = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const rows = await api.getPendingRecommendations();
      setRecommendations(rows);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to load pending recommendations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setApproverEmail((previous) => previous || defaultApprover || '');
  }, [defaultApprover]);

  useEffect(() => {
    void loadPendingRecommendations();
  }, [loadPendingRecommendations]);

  useEffect(() => {
    stream.start();
    const unsubscribe = stream.subscribe((event) => {
      if (!event.topic.startsWith('scheduling.recommendation.') && event.topic !== 'notification.created') {
        return;
      }
      void loadPendingRecommendations();
    });

    return () => {
      unsubscribe();
    };
  }, [loadPendingRecommendations]);

  const executeDecision = useCallback(
    async (
      recommendationId,
      action: 'approve' | 'reject',
    ) => {
      setProcessingId(recommendationId);
      setErrorMessage(null);
      setStatusMessage(null);

      try {
        const note = notesByRecommendation[recommendationId] || '';
        let result: SchedulingRecommendationResult;

        if (action === 'approve') {
          result = await api.approveRecommendation(recommendationId, approverEmail || undefined, note);
        } else {
          result = await api.rejectRecommendation(recommendationId, approverEmail || undefined, note);
        }

        if (result.status === 'booked') {
          setStatusMessage(`Approved ${recommendationId}. Booking ${result.booking_id} confirmed.`);
        } else if (result.status === 'pending_customer_confirmation') {
          const confirmationChannel = formatConfirmationChannel(
            result.recommendation?.customer_confirmation_method ||
            (result.email_confirmation ? 'email' : result.sms_confirmation ? 'sms' : undefined),
          );
          setStatusMessage(
            `Approved ${recommendationId}. Waiting for customer ${confirmationChannel} confirmation before booking.`,
          );
        } else if (result.status === 'conflict') {
          const alternative = result.alternative_start ? ` Alternative: ${formatDateTime(result.alternative_start)}.` : '';
          setStatusMessage(`Conflict detected for ${recommendationId}.${alternative}`);
        } else {
          setStatusMessage(`${recommendationId} moved to status: ${result.status}.`);
        }

        await loadPendingRecommendations();
        onDecisionComplete?.();
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Decision failed');
      } finally {
        setProcessingId(null);
      }
    },
    [approverEmail, loadPendingRecommendations, notesByRecommendation, onDecisionComplete],
  );

  const recommendationRows = useMemo(() => {
    return recommendations.map((recommendation) => {
      const recommendationId = recommendation.recommendation_id;
      const recommendationNote = notesByRecommendation[recommendationId] || '';
      const isProcessing = processingId === recommendationId;
      const currentStatus = String(recommendation.status || '').trim().toLowerCase();
      const isAwaitingCustomer = currentStatus === 'pending_customer_confirmation';
      const confirmationChannel = formatConfirmationChannel(recommendation.customer_confirmation_method);
      const confirmationTarget = recommendation.customer_confirmation_email || recommendation.customer_confirmation_phone;
      return (
        
          
            
              {recommendation.vehicle_id}
              Recommendation ID: {recommendationId}
            
            
              {String(recommendation.priority || 'medium').toUpperCase()}
            
            
              {String(recommendation.status || 'recommended').replace(/_/g, ' ').toUpperCase()}
            
          

          
            
              Suggested slot: {formatDateTime(recommendation.recommended_start)}
            
            
              Duration: {recommendation.estimated_duration_hours}h
            
            
              Service: {recommendation.service_type || 'repair'}
            
            
              Alert recipient: {recommendation.recipient || 'Unassigned'}
            
            {isAwaitingCustomer ? (
              
                Customer channel: {confirmationChannel}
                {confirmationTarget ? ` (${confirmationTarget})` : ''}
              
            ) : null}
          

          
            {recommendation.reason || 'No reason provided'}
          

          
            
                setNotesByRecommendation((previous) => ({
                  ...previous,
                  [recommendationId]: event.target.value,
                }))
              }
            />
            
              {!isAwaitingCustomer ? (
                <>
                   void executeDecision(recommendationId, 'approve')}
                  >
                    
                    Approve and Book
                  
                   void executeDecision(recommendationId, 'reject')}
                  >
                    
                    Reject
                  
                
              ) : (
                
                  Customer {confirmationChannel} confirmation is pending for this recommendation.
                
              )}
            
          
        
      );
    });
  }, [executeDecision, notesByRecommendation, processingId, recommendations]);

  return (
    
      
        
          
            
              
              Approval Inbox
            
            
              Triage AI suggestions, approve customer-safe slots, and maintain bay throughput.
            
          
           void loadPendingRecommendations()}>
            
            Refresh
          
        
      
      
        
          
            Pending {recommendations.length}
          
          
            Approver {approverEmail || 'Not Set'}
          
        

        
          Approver identity
           setApproverEmail(event.target.value)}
            placeholder="approver@company.com"
          />
        

        {statusMessage && (
          
            {statusMessage}
          
        )}

        {errorMessage && (
          
            {errorMessage}
          
        )}

        {loading ? (
          
            
            Loading pending recommendations...
          
        ) : null}

        {!loading && !hasRecommendations ? (
          
            
            No pending recommendations right now.
          
        ) : null}

        {!loading && hasRecommendations ? (
          {recommendationRows}
        ) : null}
      
    
  );
}
