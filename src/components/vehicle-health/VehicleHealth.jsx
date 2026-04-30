import { useState } from 'react';
import { VehicleTable } from './VehicleTable';
import { VehicleDetailPanel } from './VehicleDetailPanel';
import { VehicleDetailErrorBoundary } from './VehicleDetailErrorBoundary';


export function VehicleHealth({ onOpenDiagnosisAgent }: VehicleHealthProps) {
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  return (
    
      {/* Page Header */}
      
        Vehicle Health & Predictive Maintenance
        Real-time diagnostics and failure predictions powered by AI
      

      {/* Vehicle Data Grid */}
      

      {/* Vehicle Detail Slide-out Panel */}
      {selectedVehicle && (
         setSelectedVehicle(null)}
        >
           setSelectedVehicle(null)}
            onOpenDiagnosisAgent={onOpenDiagnosisAgent}
          />
        
      )}
    
  );
}