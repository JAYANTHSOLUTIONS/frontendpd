import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Shield, AlertTriangle, CheckCircle, Activity } from 'lucide-react';
import { api, ActivityLog, NotificationItem } from '../../services/api';
import { stream } from '../../services/stream';

export function SecurityMetrics() {
  const [activity, setActivity] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [streamConnected, setStreamConnected] = useState(false);

  useEffect(() => {
    stream.start();
    const unsubscribeConnection = stream.subscribeConnection((connected) => {
      setStreamConnected(connected);
    });

    let mounted = true;

    const load = async () => {
      const [activityRows, notificationRows] = await Promise.all([
        api.getAgentActivity(),
        api.getNotifications({ limit: 200 }),
      ]);

      if (mounted) {
        setActivity(activityRows);
        setNotifications(notificationRows);
      }
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 30000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
      unsubscribeConnection();
    };
  }, []);

  const metrics = useMemo(() => {
    const criticalAlerts = notifications.filter(
      (item) => String(item.notification_type || '').toLowerCase() === 'critical',
    ).length;

    const openWarnings = notifications.filter((item) => {
      const type = String(item.notification_type || '').toLowerCase();
      return type === 'warning' || type === 'alert' || type === 'approval_required';
    }).length;

    const reviewedCount = notifications.filter((item) => Boolean(item.acknowledged || item.read)).length;
    const reviewRate = notifications.length > 0 ? Math.round((reviewedCount / notifications.length) * 100) : 100;

    const warningCount = activity.filter((item) => item.type === 'warning' || item.type === 'alert').length;
    const complianceScore = activity.length > 0
      ? Math.max(0, Math.round(((activity.length - warningCount) / activity.length) * 1000) / 10)
      : 100;

    return [
      {
        title: 'Open Critical Incidents',
        value: String(criticalAlerts),
        change: 'Immediate response queue',
        icon,
        color: 'text-rose-700',
        bgColor: 'bg-rose-100',
      },
      {
        title: 'Open Warning Alerts',
        value: String(openWarnings),
        change: 'Requires operator review',
        icon,
        color: 'text-amber-700',
        bgColor: 'bg-amber-100',
      },
      {
        title: 'Reviewed Alert Ratio',
        value: `${reviewRate}%`,
        change: `${reviewedCount}/${notifications.length || 0} reviewed`,
        icon,
        color: 'text-green-600',
        bgColor: 'bg-green-100',
      },
      {
        title: 'Security Posture Score',
        value: `${complianceScore}%`,
        change: streamConnected ? 'Realtime stream connected' : 'Realtime stream reconnecting',
        icon,
        color: 'text-purple-600',
        bgColor: 'bg-purple-100',
      },
    ];
  }, [activity, notifications, streamConnected]);

  return (
    
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          
            
              {metric.title}
              
                
              
            
            
              {metric.value}
              {metric.change}
            
          
        );
      })}
    
  );
}
