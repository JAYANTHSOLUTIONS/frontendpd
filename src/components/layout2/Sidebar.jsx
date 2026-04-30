import * from 'react';
import Drawer from '@mui/material/Drawer';
import { cn } from '../ui/utils';


const menuItems = [
  { id: 'dashboard', label: 'Master Dashboard' },
  { id: 'vehicle-health', label: 'Vehicle Health & Predictive' },
  { id: 'diagnosis-agent', label: 'Diagnosis Agent' },
  { id: 'scheduling', label: 'Service Scheduling' },
  { id: 'security', label: 'Security & UEBA' },
];

export function Sidebar({ currentPage, onNavigate, isOpen, onClose }: SidebarProps) {
  
  const DrawerList = (
    
      {/* Logo Section (Icon removed) */}
      
        
          
            PredictAI
            Platform v2.5
          
        
      

      {/* Navigation (Icons removed) */}
      
        {menuItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
             {
                onNavigate(item.id);
                // onClose(); 
              }}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-1'
              )}
            >
              
                {item.label}
              
            
          );
        })}
      

      {/* Agent Status Indicator */}
      
        
          
            
            System Status
          
          All agents operational
        
      

      {/* Footer branding */}
      
        © 2025 PredictAI
      
    
  );

  return (
    
      {DrawerList}
    
  );
}