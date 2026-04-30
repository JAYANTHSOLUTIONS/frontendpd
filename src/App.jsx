import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext'; // ('login');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [diagnosisVehicleId, setDiagnosisVehicleId] = useState(null);

  // 1. Loading State (prevents flickering)
  if (isLoading) {
    return ();
  }

  // 2. Not Authenticated? Show Login or Register
  if (!token) {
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
      case 'dashboard':
        return ;
      case 'vehicle-health':
        return ;
      case 'scheduling':
        return ;
      case 'diagnosis-agent':
        return (
           setCurrentPage('vehicle-health')}>
            
          
        );
      case 'security':
        return ;
      case 'settings':
        return ;
      default:
        return ;
    }
  };

  return (
    
      {renderPage()}
    
  );
}

// Wrap the main App component with the Provider
export default function App() {
  return ();
} 