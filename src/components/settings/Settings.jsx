import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { NotificationPreferences } from './NotificationPreferences';
import { ServiceCenterConfig } from './ServiceCenterConfig';
import { SecuritySettings } from './SecuritySettings';

export function Settings() {
  const [activeTab, setActiveTab] = useState('notifications');

  return (
    
      {/* Page Header */}
      
        Settings & Customizations
        Manage your account, preferences, and system configurations
      

      
        
          
            
              Notifications
              Security
              Service Center
            

            
              
            

            
              
            

            
              
            
          
        
      
    
  );
}
