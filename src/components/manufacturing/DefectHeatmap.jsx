import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { AlertTriangle } from 'lucide-react';

const defectZones = [
  { id: 'engine', x: 35, y: 30, severity: 'high', count: 45, label: 'Engine Bay', description: 'Vibration sensor anomalies' },
  { id: 'transmission', x: 45, y: 50, severity: 'critical', count: 78, label: 'Transmission', description: 'Clutch plate wear' },
  { id: 'suspension-fl', x: 25, y: 70, severity: 'medium', count: 23, label: 'Front Left Suspension', description: 'Bushing degradation' },
  { id: 'suspension-fr', x: 55, y: 70, severity: 'medium', count: 21, label: 'Front Right Suspension', description: 'Bushing degradation' },
  { id: 'battery', x: 20, y: 35, severity: 'high', count: 52, label: 'Battery', description: 'Voltage fluctuations' },
  { id: 'coolant', x: 40, y: 25, severity: 'medium', count: 34, label: 'Coolant System', description: 'Temperature spikes' },
  { id: 'brakes-front', x: 40, y: 75, severity: 'low', count: 15, label: 'Front Brakes', description: 'Pad wear' },
  { id: 'fuel-pump', x: 50, y: 55, severity: 'high', count: 67, label: 'Fuel Pump', description: 'Premature wear (Tier-2 cities)' },
];

export function DefectHeatmap() {
  return (
    
      
        
          
            Vehicle Defect Heatmap - Field Data Analysis
            
              Recurring defects mapped to vehicle chassis (Q3 2023 Production - Batch #445)
            
          
          
            Last Updated: Dec 12, 2025
          
        
      
      
        
          {/* Vehicle Diagram */}
          
            
              {/* Simplified top-down vehicle outline */}
              
                {/* Vehicle Body */}
                
                {/* Windshield */}
                
                {/* Front Wheels */}
                
                
                {/* Rear Wheels */}
                
                
                {/* Engine Hood */}
                
                Engine
                {/* Cabin */}
                
              

              {/* Defect Markers */}
              {defectZones.map((zone) => (
                
                  {/* Marker */}
                  
                    
                  
                  {/* Pulse Effect */}
                  
                  {/* Tooltip */}
                  
                    {zone.label}
                    {zone.description}
                    
                      Occurrences:
                      
                        {zone.count}
                      
                    
                  
                
              ))}
            
          

          {/* Legend & Stats */}
          
            
              Severity Legend
              
                
                  
                    
                    Critical
                  
                  50+ cases
                
                
                  
                    
                    High
                  
                  30-50 cases
                
                
                  
                    
                    Medium
                  
                  15-30 cases
                
                
                  
                    
                    Low
                  
                  &lt;15 cases
                
              
            

            
              Critical Issues
              
                
                  Transmission (78 cases)
                  Batch #445 correlation
                
                
                  Fuel Pump (67 cases)
                  Tier-2 city specific
                
              
            

            
              Total Defects Analyzed
              
                {defectZones.reduce((acc, zone) => acc + zone.count, 0)}
              
              Across 2,850 vehicles
            
          
        
      
    
  );
}
