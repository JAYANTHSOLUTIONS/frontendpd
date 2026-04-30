import { useState } from 'react';
import { useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { MapPin } from 'lucide-react';
import { api, VehicleSummary } from '../../services/api';

const cityCoordinates: Record = {
  mumbai: { lat: 19.076, lng: 72.877 },
  delhi: { lat: 28.704, lng: 77.102 },
  bangalore: { lat: 12.971, lng: 77.594 },
  chennai: { lat: 13.082, lng: 80.27 },
  hyderabad: { lat: 17.385, lng: 78.486 },
  pune: { lat: 18.52, lng: 73.856 },
};

export function FleetMap() {
  const [hoveredCluster, setHoveredCluster] = useState(null);
  const [fleet, setFleet] = useState([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const rows = await api.getFleetStatus();
      if (mounted) {
        setFleet(rows);
      }
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 30000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const vehicleClusters = useMemo(() => {
    const groups = new Map();

    for (const vehicle of fleet) {
      const label = String(vehicle.location || 'Unknown').split(',')[0].trim() || 'Unknown';
      if (!groups.has(label)) {
        groups.set(label, []);
      }
      groups.get(label)?.push(vehicle);
    }

    return Array.from(groups.entries()).map(([city, vehicles], index) => {
      const key = city.toLowerCase();
      const coordinates = cityCoordinates[key] || { lat: 22.9734, lng: 78.6569 };
      return {
        id: index + 1,
        city,
        lat: coordinates.lat,
        lng: coordinates.lng,
        count: vehicles.length,
        healthy: vehicles.filter((vehicle) => vehicle.probability  vehicle.probability >= 50 && vehicle.probability  vehicle.probability >= 80).length,
      };
    });
  }, [fleet]);

  return (
    
      
        Live Fleet Map - India
      
      
        
          {/* Simplified Map Background */}
          
            {/* Map Grid */}
            
              
                
                  
                
              
              
            
          

          {/* Vehicle Clusters */}
          {vehicleClusters.map((cluster) => (
             setHoveredCluster(cluster.id)}
              onMouseLeave={() => setHoveredCluster(null)}
            >
              {/* Pin */}
              
                
                  
                
                {/* Pulse Effect */}
                
              

              {/* Tooltip */}
              {hoveredCluster === cluster.id && (
                
                  {cluster.city}
                  
                    
                      Total Vehicles:
                      {cluster.count}
                    
                    
                      Healthy:
                      
                        {cluster.healthy}
                      
                    
                    
                      Warning:
                      
                        {cluster.warning}
                      
                    
                    
                      Critical:
                      
                        {cluster.critical}
                      
                    
                  
                  
                    Click for detailed view
                  
                
              )}
            
          ))}

          {/* Legend */}
          
            Health Status:
            
              
                
                Healthy
              
              
                
                Warning
              
              
                
                Critical
              
            
          
        
      
    
  );
}
