import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { Plus, Trash2 } from 'lucide-react';

export function ServiceCenterConfig() {
  return (
    
      
        Service Center Capacity Configuration
        Configure service bay capacity and operating hours
      

      {/* Service Center Selection */}
      
        Service Center
        
          
            
          
          
            Mumbai Central Service Center
            Mumbai West Service Center
            Delhi NCR Service Center
            Bangalore East Service Center
            Chennai North Service Center
          
        
      

      

      {/* Operating Hours */}
      
        Operating Hours
        
          
            Opening Time
            
          
          
            Closing Time
            
          
        
      

      

      {/* Service Bays */}
      
        
          Service Bays Configuration
          
            
            Add Bay
          
        
        
          {[
            { id, name, type,
            { id, name, type,
            { id, name, type,
            { id, name, type,
          ].map((bay) => (
            
              
              
                
                  
                
                
                  General Service
                  Heavy Repair
                  Express Service
                  Diagnostics Only
                
              
              
                
              
            
          ))}
        
      

      

      {/* Capacity Limits */}
      
        Daily Capacity Limits
        
          
            Maximum Daily Appointments
            
          
          
            Capacity Buffer (%)
            
            Reserved capacity for urgent cases
          
        
      

      

      {/* AI Scheduling Settings */}
      
        AI Scheduling Settings
        
          
            Auto-Scheduling Threshold
            
              
                
              
              
                Critical Only (90%+ probability)
                High Priority (70%+ probability)
                Medium Priority (50%+ probability)
                All Predictions
              
            
            
              Minimum failure probability for automatic scheduling
            
          
          
            Scheduling Lead Time (days)
            
            
              Minimum advance notice for scheduled appointments
            
          
        
      

      {/* Action Buttons */}
      
        Reset to Default
        Save Configuration
      
    
  );
}
