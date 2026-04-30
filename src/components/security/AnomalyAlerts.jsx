import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AlertTriangle, ShieldAlert, XCircle, Clock3, CheckCircle2 } from 'lucide-react';
import { api, NotificationItem } from '../../services/api';
import { stream } from '../../services/stream';



const formatTimestamp = (value?: string): string => {
  const parsed = value ? new Date(value) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return value || 'Unknown time';
  }
  return parsed.toLocaleString();
};

const formatDateOnly = (value?: string): string => {
  if (!value) {
    return 'Not available';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString();
};

const toNumber = (value): number | null => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const inferRootCause = (alertReason, diagnosis?: string, telematics?: { engine_temp_c?: number; oil_pressure_psi?: number; battery_voltage?: number; rpm?: number; coolant_temp_c?: number }): string => {
  const reason = alertReason.toLowerCase();
  const diag = (diagnosis || '').toLowerCase();

  if (reason.includes('oil') || diag.includes('oil') || (telematics?.oil_pressure_psi ?? 99)  106 || (telematics?.coolant_temp_c ?? 0) > 98) {
    return 'Temperature profile suggests overheating risk, likely linked to cooling system efficiency. Cooling loop checks should be prioritized.';
  }
  if (reason.includes('battery') || diag.includes('battery') || (telematics?.battery_voltage ?? 99)  3200) {
    return 'Sustained high RPM pattern may indicate drivetrain strain under operating conditions; preventative service is advised.';
  }

  return 'Combined UEBA and telematics signals show an anomalous operating pattern requiring preventative inspection.';
};

const computeProposedDate = (riskScore?: number, explicitDate?: string): string => {
  if (explicitDate) {
    return formatDateOnly(explicitDate);
  }

  const score = Number.isFinite(Number(riskScore)) ? Number(riskScore) : 50;
  const now = new Date();
  const daysToAdd = score >= 85 ? 1 : score >= 70 ? 3 : score >= 50 ? 7 : 14;
  now.setDate(now.getDate() + daysToAdd);
  return now.toLocaleDateString();
};

export function AnomalyAlerts() {
  const [notifications, setNotifications] = useState([]);
  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [reviewedLocalIds, setReviewedLocalIds] = useState([]);
  const [processingReviewId, setProcessingReviewId] = useState(null);
  const [summaryLoadingId, setSummaryLoadingId] = useState(null);
  const [incidentSummary, setIncidentSummary] = useState(null);
  const detailPanelRef = useRef(null);
  const [pendingScrollAlertId, setPendingScrollAlertId] = useState(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getNotifications({ limit: 30 });
      if (mounted) {
        setNotifications(rows);
      }
    };

    void load();
    stream.start();
    const unsubscribe = stream.subscribe((event) => {
      if (event.topic === 'notification.created' || event.topic === 'anomaly.event') {
        void load();
      }
    });

    const timer = window.setInterval(() => {
      void load();
    }, 30000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
      unsubscribe();
    };
  }, []);

  const alerts = useMemo(() => {
    return notifications
      .filter((item) => {
        const type = String(item.notification_type || '').toLowerCase();
        return type === 'critical' || type === 'alert' || type === 'approval_required';
      })
      .slice(0, 10)
      .map((item) => {
        const type = String(item.notification_type || '').toLowerCase();
        const severity = type === 'critical' ? 'critical' : 'warning';
        return {
          id: item.id || `${item.vehicle_id}-${item.sent_at}`,
          notificationId: item.id,
          vehicleId: item.vehicle_id,
          timestamp: formatTimestamp(item.sent_at),
          severity,
          agent: 'UEBA Monitor',
          action: item.title || 'Alert raised',
          blocked: severity === 'critical',
          reason: item.message || 'No additional context provided',
          response: item.acknowledged
            ? 'Alert acknowledged by operator.'
            : 'Alert is active and waiting for review.',
        };
      });
  }, [notifications]);

  useEffect(() => {
    if (!alerts.length) {
      setSelectedAlertId(null);
      return;
    }

    if (!selectedAlertId || !alerts.some((alert) => alert.id === selectedAlertId)) {
      setSelectedAlertId(alerts[0].id);
    }
  }, [alerts, selectedAlertId]);

  useEffect(() => {
    if (!pendingScrollAlertId || pendingScrollAlertId !== selectedAlertId) {
      return;
    }

    const panel = detailPanelRef.current;
    if (!panel) {
      return;
    }

    const rect = panel.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const isOutOfView = rect.top  viewportHeight - 24;

    if (isOutOfView) {
      panel.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }

    setPendingScrollAlertId(null);
  }, [pendingScrollAlertId, selectedAlertId]);

  const selectedAlert = alerts.find((alert) => alert.id === selectedAlertId) || null;
  const reviewedSet = new Set(reviewedLocalIds);

  const handleSelectAlert = (alertId) => {
    setSelectedAlertId(alertId);
    setPendingScrollAlertId(alertId);
  };

  const markReviewed = async (alert) => {
    if (processingReviewId) {
      return;
    }

    setProcessingReviewId(alert.id);
    try {
      if (alert.notificationId) {
        await api.markNotificationRead(alert.notificationId);
      }

      setReviewedLocalIds((previous) => (previous.includes(alert.id) ? previous : [...previous, alert.id]));
    } catch {
      // Keep UI responsive even when backend endpoint is temporarily unavailable.
      setReviewedLocalIds((previous) => (previous.includes(alert.id) ? previous : [...previous, alert.id]));
    } finally {
      setProcessingReviewId(null);
    }
  };

  const handleViewFullLog = () => {
    if (!selectedAlert) {
      return;
    }

    const generateSummary = async () => {
      setSummaryLoadingId(selectedAlert.id);
      try {
        const telematics = await api.getTelematics(selectedAlert.vehicleId);
        const prediction = await api.runPrediction(selectedAlert.vehicleId, telematics || undefined);

        const rootCause = inferRootCause(selectedAlert.reason, prediction?.diagnosis, telematics || undefined);
        const proposedScheduleDate = computeProposedDate(prediction?.risk_score, prediction?.scheduled_date);

        setIncidentSummary({
          generatedAt: new Date().toLocaleString(),
          vehicleId: selectedAlert.vehicleId,
          riskScore: prediction?.risk_score,
          riskLevel: prediction?.risk_level,
          diagnosis: prediction?.diagnosis,
          rootCause,
          proposedScheduleDate,
          alertContext: selectedAlert.reason,
        });
      } finally {
        setSummaryLoadingId(null);
      }
    };

    void generateSummary();
  };

  const handleGenerateIncidentReport = (alert) => {
    const generatedAt = new Date().toISOString();
    const report = [
      '# UEBA Incident Report',
      `Generated: ${generatedAt}`,
      `Incident ID: ${alert.id}`,
      `Notification ID: ${alert.notificationId || 'N/A'}`,
      `Vehicle: ${alert.vehicleId || 'N/A'}`,
      `Severity: ${alert.severity.toUpperCase()}`,
      `Agent: ${alert.agent}`,
      `Timestamp: ${alert.timestamp}`,
      '',
      '## Action Attempted',
      alert.action,
      '',
      '## Detection Reason',
      alert.reason,
      '',
      '## UEBA Response',
      alert.response,
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? '' : '',
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? '## AI Incident Summary' : '',
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? `Root Cause: ${incidentSummary.rootCause}` : '',
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? `Proposed Schedule Date: ${incidentSummary.proposedScheduleDate}` : '',
    ].join('\n');

    const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ueba-incident-${alert.vehicleId || 'unknown'}-${Date.now()}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    
      
        
          
            
            UEBA Anomaly Detection Alerts
          
          
            
              {alerts.filter((a) => a.severity === 'critical').length} Critical
            
            
              {alerts.length} Open Alerts
            
          
        
      
      
        {alerts.length === 0 ? (
          
            No UEBA anomalies detected from live notifications.
          
        ) : (
          
            
              {alerts.map((alert) => {
                const isSelected = alert.id === selectedAlertId;
                const isReviewed = reviewedSet.has(alert.id);
                return (
                   handleSelectAlert(alert.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? alert.severity === 'critical'
                          ? 'border-rose-300 bg-rose-50'
                          : 'border-amber-300 bg-amber-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    
                      
                        
                        {alert.action}
                      
                      
                        {alert.severity.toUpperCase()}
                      
                    
                    
                       {alert.timestamp}
                      {isReviewed ? 'Reviewed' : 'Open'}
                    
                  
                );
              })}
            

            
              {selectedAlert && (
                
                  
                    
                      {selectedAlert.agent}
                      {selectedAlert.blocked && (
                        
                           BLOCKED
                        
                      )}
                    
                    {selectedAlert.timestamp}
                  

                  
                    
                      Action Attempted
                      {selectedAlert.action}
                    
                    
                      Detection Reason
                      {selectedAlert.reason}
                    
                    
                      UEBA Response
                      {selectedAlert.response}
                    
                  

                  
                    
                      {summaryLoadingId === selectedAlert.id ? 'Generating AI Summary...' : 'View Full Log'}
                    
                     void markReviewed(selectedAlert)}
                      disabled={processingReviewId === selectedAlert.id}
                    >
                       {processingReviewId === selectedAlert.id ? 'Marking...' : 'Mark'}
                    
                     handleGenerateIncidentReport(selectedAlert)}>Generate Incident Report
                  

                  {incidentSummary && incidentSummary.vehicleId === selectedAlert.vehicleId && (
                    
                      
                        AI Full Incident Summary
                        Generated: {incidentSummary.generatedAt}
                      
                      
                        
                          Vehicle: {incidentSummary.vehicleId}
                        
                        
                          Risk:{' '}
                          {toNumber(incidentSummary.riskScore) !== null ? `${incidentSummary.riskScore} (${incidentSummary.riskLevel || 'UNKNOWN'})` : 'Not available'}
                        
                      
                      
                        Why This Alert Was Created: {incidentSummary.rootCause}
                      
                      
                        Telematics + Diagnosis Summary:{' '}
                        {incidentSummary.diagnosis || incidentSummary.alertContext}
                      
                      
                        Proposed Schedule Date: {incidentSummary.proposedScheduleDate}
                      
                    
                  )}
                
              )}
            
          
        )}
      
    
  );
}
