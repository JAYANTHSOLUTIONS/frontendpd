import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { AlertTriangle } from 'lucide-react';

const defectZones = [
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description,
  { id, x, y, severity, count, label, description)' },
];

export function DefectHeatmap() {
  return (
    
      
        
          
            Vehicle Defect Heatmap - Field Data Analysis
            
              Recurring defects mapped to vehicle chassis (Q3 2023 Production - Batch #445)
            
          
          
            Last Updated, 2025
          
        
      
      
        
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
                    
                      Occurrences
                      
                    
                  
                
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
