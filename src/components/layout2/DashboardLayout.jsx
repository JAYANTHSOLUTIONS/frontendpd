import {, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Footer } from './Footer';


export function DashboardLayout({ children, currentPage, onNavigate }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    
      
      {/* Sidebar Drawer */}
       setIsSidebarOpen(false)}
      />

      
        
        {/* ✅ CHANGED: Connected onMenuClick to open the sidebar */}
         setIsSidebarOpen(true)} 
        />
        
        {/* The main content area where children are rendered */}
        
          {children}
        
        
        
      
    
  );
}