import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FileText, Calendar, AlertTriangle, Activity } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { api, AnalysisResult, TelematicsData, VehicleSummary } from '../../services/api';


const toNumber = (value): number | null => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const formatDate = (value?: string): string => {
  if (!value) {
    return 'Not available';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString();
};

const proposedScheduleDate = (analysis: AnalysisResult | null): string => {
  if (analysis?.scheduled_date) {
    return formatDate(analysis.scheduled_date);
  }

  const score = toNumber(analysis?.risk_score) ?? 50;
  const date = new Date();
  const days = score >= 85 ? 1 : score >= 70 ? 3 : score >= 50 ? 7 : 14;
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString();
};

const inferRootCause = (analysis: AnalysisResult | null, telematics: TelematicsData | null): string => {
  const diagnosis = String(analysis?.diagnosis || '').toLowerCase();

  if (diagnosis.includes('oil') || (toNumber(telematics?.oil_pressure_psi) ?? 99)  106) {
    return 'Temperature pattern indicates overheating risk, likely around coolant or thermal management performance.';
  }
  if (diagnosis.includes('battery') || (toNumber(telematics?.battery_voltage) ?? 99)  3200) {
    return 'Sustained high RPM trend indicates drivetrain stress and increased maintenance urgency.';
  }

  return 'Combined telemetry and diagnosis indicate anomalous behavior requiring proactive workshop inspection.';
};

const formatDiagnosisSource = (value?: string): string => {
  const raw = String(value || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
  if (!raw) {
    return 'Source Pending';
  }
  return raw
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

export function DiagnosisAgent({ vehicleId }: DiagnosisAgentProps) {
  const [fleet, setFleet] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicleId);
  const [telematics, setTelematics] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [analysisByVehicle, setAnalysisByVehicle] = useState>({});
  const [telematicsByVehicle, setTelematicsByVehicle] = useState>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isFleetLoading, setIsFleetLoading] = useState(false);
  const detailsPanelRef = useRef(null);

  useEffect(() => {
    if (vehicleId && vehicleId !== selectedVehicleId) {
      setSelectedVehicleId(vehicleId);
    }
  }, [selectedVehicleId, vehicleId]);

  useEffect(() => {
    let mounted = true;

    const loadFleet = async () => {
      setIsFleetLoading(true);
      try {
        const rows = await api.getFleetStatus();
        if (!mounted) {
          return;
        }

        setFleet(rows);

        if (!selectedVehicleId && rows.length > 0) {
          setSelectedVehicleId(rows[0].vin);
        }
      } finally {
        if (mounted) {
          setIsFleetLoading(false);
        }
      }
    };

    void loadFleet();

    return () => {
      mounted = false;
    };
  }, [vehicleId]);

  useEffect(() => {
    if (!selectedVehicleId) {
      setAnalysis(null);
      setTelematics(null);
      return;
    }

    setAnalysis(analysisByVehicle[selectedVehicleId] ?? null);
    setTelematics(telematicsByVehicle[selectedVehicleId] ?? null);
  }, [analysisByVehicle, selectedVehicleId, telematicsByVehicle]);

  useEffect(() => {
    if (!selectedVehicleId) {
      return;
    }

    const panel = detailsPanelRef.current;
    if (!panel) {
      return;
    }

    const isNarrowLayout = window.matchMedia('(max-width: 1023px)').matches;
    if (!isNarrowLayout) {
      return;
    }

    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedVehicleId]);

  const rootCause = useMemo(() => inferRootCause(analysis, telematics), [analysis, telematics]);
  const scheduleDate = useMemo(() => proposedScheduleDate(analysis), [analysis]);
  const riskScore = toNumber(analysis?.risk_score) ?? 0;
  const riskLevel = String(analysis?.risk_level || 'LOW').toUpperCase();
  const diagnosisSource = useMemo(() => formatDiagnosisSource(analysis?.diagnosis_source), [analysis?.diagnosis_source]);
  const diagnosisGeneratedAt = useMemo(() => {
    const raw = telematics?.timestamp_utc;
    if (!raw) {
      return new Date().toLocaleString();
    }
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? raw : parsed.toLocaleString();
  }, [telematics?.timestamp_utc]);
  const issueList = useMemo(
    () => (analysis?.detected_issues && analysis.detected_issues.length > 0 ? analysis.detected_issues.slice(0, 6) : ['No explicit issue extracted yet.']),
    [analysis?.detected_issues],
  );
  const selectedVehicle = useMemo(
    () => fleet.find((entry) => entry.vin === selectedVehicleId) || null,
    [fleet, selectedVehicleId],
  );

  const runDiagnosis = async () => {
    if (!selectedVehicleId) {
      return;
    }

    setIsLoading(true);
    try {
      const telemetry = await api.getTelematics(selectedVehicleId);
      const prediction = await api.runPrediction(selectedVehicleId, telemetry || undefined);
      setTelematics(telemetry);
      setAnalysis(prediction);
      setTelematicsByVehicle((previous) => ({
        ...previous,
        [selectedVehicleId]: telemetry,
      }));
      setAnalysisByVehicle((previous) => ({
        ...previous,
        [selectedVehicleId]: prediction,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedVehicleId || analysisByVehicle[selectedVehicleId] !== undefined || isLoading) {
      return;
    }

    void runDiagnosis();
  }, [analysisByVehicle, isLoading, selectedVehicleId]);

  const filteredFleet = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) {
      return fleet;
    }

    return fleet.filter((entry) => {
      const vin = String(entry.vin || '').toLowerCase();
      const model = String(entry.model || '').toLowerCase();
      const location = String(entry.location || '').toLowerCase();
      return vin.includes(term) || model.includes(term) || location.includes(term);
    });
  }, [fleet, searchQuery]);

  const handleDownload = () => {
    if (!selectedVehicleId) {
      return;
    }

    const markdown = [
      '# Diagnosis Agent Report',
      `Vehicle: ${selectedVehicleId}`,
      `Generated: ${new Date().toISOString()}`,
      `Risk: ${riskLevel} (${riskScore}/100)`,
      `Proposed Schedule Date: ${scheduleDate}`,
      '',
      '## Why Alert Was Created',
      rootCause,
      '',
      '## Diagnosis Narrative',
      analysis?.diagnosis || 'Diagnosis was not available from the backend at this time.',
      '',
      '## Telematics Snapshot',
      '```json',
      JSON.stringify(telematics || {}, null, 2),
      '```',
    ].join('\n');

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedVehicleId}-diagnosis-agent-${Date.now()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    
      
      
        
          Diagnosis Agent
          Select any vehicle card below to generate and review full diagnosis
        
        
           void runDiagnosis()} disabled={!selectedVehicleId || isLoading}>
             {isLoading ? 'Running Diagnosis...' : 'Analyze Selected Vehicle'}
          
          
             Download Full Report
          
        
      
      

      
        
          
            
              Fleet Vehicles
              {filteredFleet.length}
            
          
          
             setSearchQuery(event.target.value)}
              placeholder="Search by VIN, model, or location"
            />

            {isFleetLoading && Loading fleet vehicles...}

            {!isFleetLoading && filteredFleet.length === 0 && (
              No vehicles available for diagnosis.
            )}

            
            
            {filteredFleet.map((entry) => {
              const isSelected = entry.vin === selectedVehicleId;
              const probability = Math.round(Number(entry.probability || 0));
              return (
                 {
                    setSelectedVehicleId(entry.vin);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-blue-300 bg-blue-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  
                    
                      {entry.vin}
                      {entry.model || 'Unknown Model'}
                    
                    {probability}%
                  
                  {entry.location || 'Unknown location'}
                
              );
            })}
            
            
          
        

        
          
            
              
                {selectedVehicleId ? `Vehicle ${selectedVehicleId}` : 'Select a vehicle to start diagnosis'}
              
              
                Risk {riskLevel}
                Score {riskScore}/100
              
            
          
          
            {!selectedVehicleId && (
              Select any vehicle from the left panel and click Analyze Selected Vehicle.
            )}

            {selectedVehicle && (
              
                
                  Model: {selectedVehicle.model || 'Unknown'}
                
                
                  Predicted Failure: {selectedVehicle.predictedFailure || 'N/A'}
                
                
                  Action: {selectedVehicle.action || 'Monitoring'}
                
              
            )}

            {isLoading && Generating diagnosis summary...}

            {selectedVehicleId && (
              <>
                
                  
                    Current Risk Snapshot
                    {riskLevel} ({riskScore}/100)
                  
                  
                    
                  
                  {riskScore >= 75 ? 'Immediate service action required.' : riskScore >= 45 ? 'Schedule urgent preventive service.' : 'Continue monitoring and preventive service window.'}
                

                
                  Key Findings
                  
                    {issueList.map((issue, index) => (
                      
                        {issue}
                      
                    ))}
                  
                

                
                  
                     Why This Alert Was Created
                  
                  {rootCause}
                

                
                  
                     Proposed Schedule Date
                  
                  {scheduleDate}
                

                
                  
                    
                       Diagnosis Narrative
                    
                    Generated {diagnosisGeneratedAt}
                  
                  
                    
                      {analysis?.diagnosis || 'Diagnosis is not available yet. Click Analyze Selected Vehicle to generate a full diagnosis.'}
                    
                  
                

                
                  
                     Operations Summary
                  
                  
                    
                      Diagnosis Source
                      {diagnosisSource}
                    
                    
                      Generated
                      {diagnosisGeneratedAt}
                    
                    
                      Issues Count
                      {analysis?.detected_issues?.length || 0}
                    
                    
                      Pipeline
                      {analysis?.fallback_reason ? 'Fallback Active' : 'Primary Healthy'}
                    
                  
                
              
            )}
          
        
      
    
  );
}
