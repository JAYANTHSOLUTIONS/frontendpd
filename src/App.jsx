import { useState } from 'react';
import { AuthProvider, useAuth } from './components/context/AuthContext.jsx'; // 
        
      
    );
  }

  // 2. Not Authenticated? Show Login or Register
  if (token) {
    if (currentScreen === 'register') {
      return (
         setCurrentScreen('login')} 
        />
      );
    }
    return (
       setCurrentScreen('register')} 
      />
    );
  }

  // 3. Authenticated? Show Dashboard Layout
  const handleNavigate = (page) => {
    if (page === 'logout') {
      logout(); // Call context's logout
      setCurrentScreen('login');
      setCurrentPage('dashboard');
      setDiagnosisVehicleId(null);
    } else {
      setCurrentPage(page);
    }
  };

  const handleOpenDiagnosisAgent = (vehicleId) => {
    setDiagnosisVehicleId(vehicleId);
    setCurrentPage('diagnosis-agent');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard'>;
      case 'vehicle-health'={handleOpenDiagnosisAgent} />;
      case 'scheduling'>;
      case 'diagnosis-agent'
           setCurrentPage('vehicle-health')}>
            
          
        );
      case 'security'>;
      case 'settings'>;
      default>;
    }
  };

  return (
    
      {renderPage()}
    
  );
}

// Wrap the main App component with the Provider
export default function App() {
  return (
    
      
    
  );
}
