import { useState } from 'react';
import { useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { MapPin } from 'lucide-react';
import { api, VehicleSummary } from '../../services/api';

const cityCoordinates= {
  mumbai, lng,
  delhi, lng,
  bangalore, lng,
  chennai, lng,
  hyderabad, lng,
  pune, lng,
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
      if (groups.has(label)) {
        groups.set(label, []);
      }
      groups.get(label)?.push(vehicle);
    }

    return Array.from(groups.entries()).map(([city, vehicles], index) => {
      const key = city.toLowerCase();
      const coordinates = cityCoordinates[key] || { lat, lng
      return {
        id,
        city,
        lat,
        lng,
        count,
        healthy) => vehicle.probability  vehicle.probability >= 50 && vehicle.probability  vehicle.probability >= 80).length,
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
                  
                    
                      Total Vehicles
                    
                    
                      Healthy
                      
                    
                    
                      Warning
                      
                    
                    
                      Critical
                      
                    
                  
                  
                    Click for detailed view
                  
                
              )}
            
          ))}

          {/* Legend */}
          
            Health Status
              
              
                
                Warning
              
              
                
                Critical
              
            
          
        
      
    
  );
}
