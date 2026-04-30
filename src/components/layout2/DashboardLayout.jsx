import {, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Footer } from './Footer';


export function DashboardLayout({ children, currentPage, onNavigate }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    
      
      {/* Sidebar Drawer */}
       setIsSidebarOpen(false)}
      />

      
        
        {/* ✅ CHANGED
         setIsSidebarOpen(true)} 
        />
        
        {/* The main content area where children are rendered */}
        
          {children}
        
        
        
      
    
  );
}