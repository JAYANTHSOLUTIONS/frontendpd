import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';
import { Bell, Mail, Smartphone, AlertCircle, Check } from 'lucide-react';

const defaultNotificationSettings = [
  {
    category: 'AI Agent Activity',
    settings: [
      { id: 'agent-anomaly', label: 'Security anomaly detected', description: 'Alert when UEBA detects unusual agent behavior', enabled: true },
      { id: 'agent-action', label: 'Autonomous agent actions', description: 'Notify when agents schedule appointments or contact customers', enabled: true },
      { id: 'agent-error', label: 'Agent errors and failures', description: 'Alert when agents encounter errors', enabled: true },
    ],
  },
  {
    category: 'Vehicle Health',
    settings: [
      { id: 'health-critical', label: 'Critical failure predictions', description: 'Immediate alerts for high-probability failures', enabled: true },
      { id: 'health-warning', label: 'Warning-level predictions', description: 'Moderate-risk failure predictions', enabled: true },
      { id: 'health-summary', label: 'Daily fleet health summary', description: 'Daily digest of fleet health status', enabled: false },
    ],
  },
  {
    category: 'Service Scheduling',
    settings: [
      { id: 'schedule-capacity', label: 'Capacity alerts', description: 'Alert when demand exceeds service center capacity', enabled: true },
      { id: 'schedule-conflict', label: 'Scheduling conflicts', description: 'Notify when manual review is needed', enabled: true },
      { id: 'schedule-summary', label: 'Weekly scheduling summary', description: 'Weekly report of scheduling performance', enabled: true },
    ],
  },
  {
    category: 'Manufacturing Quality',
    settings: [
      { id: 'mfg-critical', label: 'Critical CAPA alerts', description: 'Immediate alerts for critical quality issues', enabled: true },
      { id: 'mfg-insights', label: 'New AI insights available', description: 'Notify when AI generates new RCA insights', enabled: true },
      { id: 'mfg-report', label: 'Monthly quality reports', description: 'Monthly manufacturing quality summary', enabled: false },
    ],
  },
];

export function NotificationPreferences() {
  // Channel states
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [inAppEnabled, setInAppEnabled] = useState(true);

  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState(defaultNotificationSettings);
  
  // UI states
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load saved preferences from localStorage on mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem('notificationPreferences');
    if (savedPreferences) {
      try {
        const parsed = JSON.parse(savedPreferences);
        setEmailEnabled(parsed.emailEnabled ?? true);
        setSmsEnabled(parsed.smsEnabled ?? true);
        setInAppEnabled(parsed.inAppEnabled ?? true);
        setNotificationSettings(parsed.settings ?? defaultNotificationSettings);
      } catch (error) {
        console.error('Failed to load notification preferences:', error);
      }
    }
  }, []);

  // Mark when any setting updates
  useEffect(() => {
    setHasChanges(true);
    setSaveSuccess(false);
  }, [emailEnabled, smsEnabled, inAppEnabled, notificationSettings]);

  // Handle individual notification toggle
  const handleNotificationToggle = (categoryIndex, settingId, checked) => {
    setNotificationSettings(prev => {
      const updated = [...prev];
      const setting = updated[categoryIndex].settings.find(s => s.id === settingId);
      if (setting) {
        setting.enabled = checked;
      }
      return updated;
    });
  };

  // Save preferences
  const handleSave = async () => {
    setIsSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Save to localStorage
    const preferences = {
      emailEnabled,
      smsEnabled,
      inAppEnabled,
      settings: notificationSettings,
    };
    localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
    
    setIsSaving(false);
    setSaveSuccess(true);
    setHasChanges(false);
    
    // Hide success message after 3 seconds
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Reset to default
  const handleReset = () => {
    setEmailEnabled(true);
    setSmsEnabled(true);
    setInAppEnabled(true);
    setNotificationSettings(JSON.parse(JSON.stringify(defaultNotificationSettings)));
    localStorage.removeItem('notificationPreferences');
    setSaveSuccess(false);
    setHasChanges(false);
  };

  return (
    
      
        
          
          Notification Preferences
        
        Configure how and when you receive notifications
      

      {/* Success Message */}
      {saveSuccess && (
        
          
          
            Preferences saved successfully
            Your notification settings have been updated.
          
        
      )}

      {/* Notification Channels */}
      
        
          
          Notification Channels
        
        
          
            
              
              
                Email Notifications
                Receive notifications via email
              
            
            
          
          
            
              
              
                SMS Notifications
                Receive critical alerts via SMS
              
            
            
          
          
            
              
              
                In-App Notifications
                Show notifications in the application
              
            
            
          
        
      

      {/* Notification Categories */}
      {notificationSettings.map((category, categoryIndex) => (
        
          {category.category}
          
            {category.settings.map((setting) => (
              
                
                  {setting.label}
                  {setting.description}
                
                 handleNotificationToggle(categoryIndex, setting.id, checked)}
                />
              
            ))}
          
          {categoryIndex }
        
      ))}

      {/* Action Buttons */}
      
        
          {hasChanges && !saveSuccess && (
            
              
              You have unsaved changes
            
          )}
        
        
          
            Reset to Default
          
          
            {isSaving ? 'Saving...' : 'Save Preferences'}
          
        
      
    
  );
}
