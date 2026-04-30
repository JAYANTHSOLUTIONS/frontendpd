import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Download, FileText, TrendingUp } from 'lucide-react';

const capaInsights = [
  {
    id: '1',
    component: 'Fuel Pump Type B',
    issue: 'Premature wear in Tier-2 city climates',
    aiInsight: 'Correlated to batch #455 production anomaly. Supplier QA deviation detected in temperature testing protocol.',
    affectedVehicles: 67,
    batch: 'Batch #455',
    suggestedAction: 'Review supplier QA process for Batch #455. Implement enhanced temperature stress testing.',
    priority: 'high',
    status: 'investigation',
  },
  {
    id: '2',
    component: 'Transmission Clutch Plates',
    issue: 'Accelerated degradation under heavy load',
    aiInsight: 'Pattern detected in vehicles with high-temperature operation (>40°C ambient). Material specification variance found.',
    affectedVehicles: 78,
    batch: 'Batch #445',
    suggestedAction: 'Evaluate material composition. Consider heat-resistant coating for high-temp regions.',
    priority: 'critical',
    status: 'action-required',
  },
  {
    id: '3',
    component: 'Battery Management System',
    issue: 'Voltage fluctuation events',
    aiInsight: 'Software version 2.3.1 correlation. Firmware update resolves 92% of cases in test environment.',
    affectedVehicles: 52,
    batch: 'Software v2.3.1',
    suggestedAction: 'Deploy OTA firmware update v2.4.0 to affected vehicles. Monitor post-update metrics.',
    priority: 'high',
    status: 'solution-identified',
  },
  {
    id: '4',
    component: 'Suspension Bushings (Front)',
    issue: 'Premature bushing degradation',
    aiInsight: 'Concentrated in rough-road environments. Rubber compound hardness variance detected in supplier lot #R-8821.',
    affectedVehicles: 44,
    batch: 'Lot #R-8821',
    suggestedAction: 'Recall supplier lot. Implement incoming material hardness testing.',
    priority: 'medium',
    status: 'investigation',
  },
  {
    id: '5',
    component: 'Coolant System Sensors',
    issue: 'False temperature readings',
    aiInsight: 'Sensor calibration drift after 20K km. Manufacturing calibration process timing reduced by 15% in Q3.',
    affectedVehicles: 34,
    batch: 'Q3 2023 Production',
    suggestedAction: 'Restore original calibration duration. Issue service bulletin for sensor recalibration.',
    priority: 'medium',
    status: 'solution-identified',
  },
  {
    id: '6',
    component: 'Engine Vibration Dampers',
    issue: 'Increased vibration at idle',
    aiInsight: 'New damper supplier (Supplier C) introduced in Week 32. Design tolerance mismatch identified.',
    affectedVehicles: 29,
    batch: 'Week 32-36',
    suggestedAction: 'Revert to Supplier A for critical dampers. Update supplier specification document.',
    priority: 'low',
    status: 'investigation',
  },
];

export function CAPAInsights() {
  return (
    
      
        
          
            CAPA Insights - AI-Generated Root Cause Analysis
            
              Field failures automatically correlated with production data, supplier quality metrics, and manufacturing process logs
            
          
          
            
              
              Generate Report
            
            
              
              Export Data
            
          
        
      
      
        
          
            
              
                Component
                Issue Description
                AI Insight
                Affected
                Priority
                Status
              
            
            
              {capaInsights.map((insight) => (
                
                  
                    
                      {insight.component}
                      {insight.batch}
                    
                  
                  
                    {insight.issue}
                  
                  
                    
                      
                        
                          
                          AI Analysis:
                        
                        {insight.aiInsight}
                      
                      
                        Suggested Action:
                        {insight.suggestedAction}
                      
                    
                  
                  
                    
                      {insight.affectedVehicles}
                      vehicles
                    
                  
                  
                    
                      {insight.priority.toUpperCase()}
                    
                  
                  
                    
                      {insight.status.replace('-', ' ')}
                    
                  
                
              ))}
            
          
        

        {/* Summary Cards */}
        
          
            Critical Priority
            1
            Immediate action needed
          
          
            High Priority
            2
            Action within 7 days
          
          
            Solutions Identified
            2
            Ready for deployment
          
          
            Total Affected Vehicles
            304
            Across all issues
          
        
      
    
  );
}
