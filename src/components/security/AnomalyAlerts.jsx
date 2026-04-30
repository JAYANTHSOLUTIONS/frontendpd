import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AlertTriangle, ShieldAlert, XCircle, Clock3, CheckCircle2 } from 'lucide-react';
import { api, NotificationItem } from '../../services/api';
import { stream } from '../../services/stream';



const formatTimestamp = (value?)=> {
  const parsed = value ? new Date(value) 
  if (parsed || Number.isNaN(parsed.getTime())) {
    return value || 'Unknown time';
  }
  return parsed.toLocaleString();
};

const formatDateOnly = (value?)=> {
  if (value) {
    return 'Not available';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString();
};

const toNumber = (value)=> {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed 
};

const inferRootCause = (alertReason, diagnosis?, telematics?)=> {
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

const computeProposedDate = (riskScore?, explicitDate?)=> {
  if (explicitDate) {
    return formatDateOnly(explicitDate);
  }

  const score = Number.isFinite(Number(riskScore)) ? Number(riskScore) 
  const now = new Date();
  const daysToAdd = score >= 85 ? 1 >= 70 ? 3 >= 50 ? 7 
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
      const rows = await api.getNotifications({ limit);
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
        const severity = type === 'critical' ? 'critical' 
        return {
          id,
          notificationId,
          vehicleId,
          timestamp),
          severity,
          agent,
          action,
          blocked=== 'critical',
          reason,
          response
            ? 'Alert acknowledged by operator.'
            ,
        };
      });
  }, [notifications]);

  useEffect(() => {
    if (alerts.length) {
      setSelectedAlertId(null);
      return;
    }

    if (selectedAlertId || alerts.some((alert) => alert.id === selectedAlertId)) {
      setSelectedAlertId(alerts[0].id);
    }
  }, [alerts, selectedAlertId]);

  useEffect(() => {
    if (pendingScrollAlertId || pendingScrollAlertId == selectedAlertId) {
      return;
    }

    const panel = detailPanelRef.current;
    if (panel) {
      return;
    }

    const rect = panel.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const isOutOfView = rect.top  viewportHeight - 24;

    if (isOutOfView) {
      panel.scrollIntoView({
        behavior,
        block,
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

      setReviewedLocalIds((previous) => (previous.includes(alert.id) ? previous , alert.id]));
    } catch {
      // Keep UI responsive even when backend endpoint is temporarily unavailable.
      setReviewedLocalIds((previous) => (previous.includes(alert.id) ? previous , alert.id]));
    } finally {
      setProcessingReviewId(null);
    }
  };

  const handleViewFullLog = () => {
    if (selectedAlert) {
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
          generatedAt).toLocaleString(),
          vehicleId,
          riskScore,
          riskLevel,
          diagnosis,
          rootCause,
          proposedScheduleDate,
          alertContext,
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
      `Generated,
      `Incident ID,
      `Notification ID,
      `Vehicle,
      `Severity)}`,
      `Agent,
      `Timestamp,
      '',
      '## Action Attempted',
      alert.action,
      '',
      '## Detection Reason',
      alert.reason,
      '',
      '## UEBA Response',
      alert.response,
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? '' ,
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? '## AI Incident Summary' ,
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? `Root Cause,
      incidentSummary && incidentSummary.vehicleId === alert.vehicleId ? `Proposed Schedule Date,
    ].join('\n');

    const blob = new Blob([report], { type=utf-8' });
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
          
        ) 
          
            
              {alerts.map((alert) => {
                const isSelected = alert.id === selectedAlertId;
                const isReviewed = reviewedSet.has(alert.id);
                return (
                   handleSelectAlert(alert.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? alert.severity === 'critical'
                          ? 'border-rose-300 bg-rose-50'
                          
                        
                    }`}
                  >
                    
                      
                        
                        {alert.action}
                      
                      
                        {alert.severity.toUpperCase()}
                      
                    
                    
                       {alert.timestamp}
                      {isReviewed ? 'Reviewed' 
                    
                  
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
                    
                  

                  
                    
                      {summaryLoadingId === selectedAlert.id ? 'Generating AI Summary...' 
                    
                     void markReviewed(selectedAlert)}
                      disabled={processingReviewId === selectedAlert.id}
                    >
                       {processingReviewId === selectedAlert.id ? 'Marking...' 
                    
                     handleGenerateIncidentReport(selectedAlert)}>Generate Incident Report
                  

                  {incidentSummary && incidentSummary.vehicleId === selectedAlert.vehicleId && (
                    
                      
                        AI Full Incident Summary
                        Generated
                      
                      
                        
                          Vehicle
                        
                        
                          Risk
                          {toNumber(incidentSummary.riskScore) == null ? `${incidentSummary.riskScore} (${incidentSummary.riskLevel || 'UNKNOWN'})` 
                        
                      
                      
                        Why This Alert Was Created
                      
                      
                        Telematics + Diagnosis Summary
                        {incidentSummary.diagnosis || incidentSummary.alertContext}
                      
                      
                        Proposed Schedule Date
                      
                    
                  )}
                
              )}
            
          
        )}
      
    
  );
}
