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
    id,
    component,
    issue,
    aiInsight,
    affectedVehicles,
    batch,
    suggestedAction,
    priority,
    status,
  },
  {
    id,
    component,
    issue,
    aiInsight>40°C ambient). Material specification variance found.',
    affectedVehicles,
    batch,
    suggestedAction,
    priority,
    status,
  },
  {
    id,
    component,
    issue,
    aiInsight,
    affectedVehicles,
    batch,
    suggestedAction,
    priority,
    status,
  },
  {
    id,
    component)',
    issue,
    aiInsight,
    affectedVehicles,
    batch,
    suggestedAction,
    priority,
    status,
  },
  {
    id,
    component,
    issue,
    aiInsight,
    affectedVehicles,
    batch,
    suggestedAction,
    priority,
    status,
  },
  {
    id,
    component,
    issue,
    aiInsight) introduced in Week 32. Design tolerance mismatch identified.',
    affectedVehicles,
    batch,
    suggestedAction,
    priority,
    status,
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
                  
                  
                    
                      
                        
                          
                          AI Analysis
                      
                      
                        Suggested Action
                      
                    
                  
                  
                    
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
