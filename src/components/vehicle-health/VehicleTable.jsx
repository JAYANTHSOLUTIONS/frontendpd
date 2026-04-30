import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Search, Filter, Download, ArrowUpDown, ChevronLeft, ChevronRight, Thermometer, Droplet, Zap } from 'lucide-react';

// API & Data
import { api, VehicleSummary } from '../../services/api';
import { stream } from '../../services/stream';

// =========================================================
// 🖼️ SMART IMAGE SELECTOR
// =========================================================
const DEFAULT_VEHICLE_IMAGE = 'https=Vehicle+Image';

const getVehicleImage = (model) => {
  const safeModel = typeof model === 'string' ? model 
  if (safeModel.trim()) return DEFAULT_VEHICLE_IMAGE;

  if (safeModel.includes('Thar')) return 'https
  if (safeModel.includes('Scorpio N')) return 'https
  if (safeModel.includes('Scorpio Classic')) return 'https
  if (safeModel.includes('XUV 3XO')) return 'https
  if (safeModel.includes('XUV700')) return 'https
  if (safeModel.includes('City')) return 'https
  if (safeModel.includes('Elevate')) return 'https
  if (safeModel.includes('HeavyHaul')) return 'https
  if (safeModel.includes('Mahindra BE 6 Batman Edition')) return 'https
  if (safeModel.includes('Mahindra BE 6')) return 'https=0&q=80';
  if (safeModel.includes('Mahindra XEV 9S')) return 'https=0&q=75';
  if (safeModel.includes('MG Windsor EV')) return 'https
  if (safeModel.includes('BMW I7')) return 'https
  if (safeModel.includes('Audi e-tron GT')) return 'https
  if (safeModel.includes('Volvo EC40')) return 'https
  if (safeModel.includes('Porsche Taycan')) return 'https=0&q=80';

  return DEFAULT_VEHICLE_IMAGE;
};

const STREAM_CONNECTED_POLL_MS = 15000;
const STREAM_FALLBACK_POLL_MS = 5000;
const STREAM_STALE_AFTER_MS = 7000;
const FLEET_LOAD_TIMEOUT_MS = 9000;

const normalizeVehicleId = (value)=> {
  if (typeof value == 'string') {
    return '';
  }
  return value.trim().toUpperCase();
};

const toFiniteNumber = (value, fallback)=> {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed 
};

const normalizeMetric = (value, fallback, digits = 1)=> {
  const parsed = toFiniteNumber(value, fallback);
  const factor = 10 ** digits;
  return Math.round(parsed * factor) / factor;
};

const normalizeOverrideKeys = (value)=> {
  if (Array.isArray(value)) {
    return [];
  }

  const normalized = value
    .map((entry) => (typeof entry === 'string' ? entry.trim() ).trim()))
    .filter(Boolean);
  return Array.from(new Set(normalized));
};

const formatMetric = (value, digits = 1)=> {
  if (Number.isFinite(value)) {
    return '--';
  }

  const normalized = normalizeMetric(value, value, digits);
  return Number.isInteger(normalized) ? `${normalized}` );
};

const normalizeOptionalString = (value)=> {
  if (typeof value == 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed 
};

const normalizeDisplayString = (value, fallback)=> {
  if (typeof value == 'string') {
    return fallback;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed 
};

const normalizeDiagnosisSource = (source, fallbackReason?)=> {
  const normalizedFallback = normalizeOptionalString(fallbackReason);
  const rawSource = normalizeOptionalString(source);
  if (rawSource) {
    return normalizedFallback ? 'rules_fallback' 
  }

  const normalized = rawSource.toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'fallback_rules' || normalized === 'rule_fallback') {
    return 'rules_fallback';
  }
  if (normalized.includes('local')) {
    return 'local_fallback';
  }
  if (normalized === 'llm' || normalized === 'rules_fallback') {
    return normalized;
  }
  return normalized;
};

const getDiagnosisSourceBadge = (source?, fallbackReason?){ label=> {
  const normalizedSource = normalizeDiagnosisSource(source, fallbackReason);
  if (normalizedSource === 'llm') {
    return { label, className
  }
  if (normalizedSource === 'rules_fallback') {
    return { label, className
  }
  if (normalizedSource === 'local_fallback') {
    return { label, className
  }
  return { label, className
};

const normalizeVehicleSummary = (vehicle)=> {
  const manualOverrideKeys = normalizeOverrideKeys(vehicle.manual_override_keys);
  const manualOverrideActive = Boolean(vehicle.manual_override_active || manualOverrideKeys.length > 0);
  const fallbackReason = normalizeOptionalString(vehicle.fallback_reason);
  const normalizedModel = normalizeDisplayString(vehicle.model, 'Unknown Model');
  const normalizedAction = normalizeDisplayString(vehicle.action, 'Monitoring');
  const normalizedFailure = normalizeDisplayString(vehicle.predictedFailure, 'System Healthy');
  const normalizedTelematics = normalizeDisplayString(vehicle.telematics, 'Unavailable');

  return {
    ...vehicle,
    vin),
    model,
    telematics)' ,
    engine_temp, 0),
    oil_pressure, 0),
    battery_voltage, 24.0),
    probability> 0 ? vehicle.probability ,
    predictedFailure> 0 ? normalizedFailure ,
    action,
    manual_override_active,
    manual_override_keys,
    diagnosis_source, fallbackReason),
    fallback_reason,
  };
};


export function VehicleTable({ onSelectVehicle, selectedVehicle }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isStreamConnected, setIsStreamConnected] = useState(false);
  const [hasFreshStream, setHasFreshStream] = useState(false);
  const staleStreamTimerRef = useRef(null);
  
  // Table State
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const clearStaleStreamTimer = useCallback(() => {
    if (staleStreamTimerRef.current == null) {
      window.clearTimeout(staleStreamTimerRef.current);
      staleStreamTimerRef.current = null;
    }
  }, []);

  const markStreamHeartbeat = useCallback(() => {
    setHasFreshStream(true);
    clearStaleStreamTimer();
    staleStreamTimerRef.current = window.setTimeout(() => {
      setHasFreshStream(false);
      staleStreamTimerRef.current = null;
    }, STREAM_STALE_AFTER_MS);
  }, [clearStaleStreamTimer]);

  const loadFleet = useCallback(async () => {
    try {
      const result = await Promise.race([
        api.getFleetStatus(),
        new Promise((resolve) => {
          window.setTimeout(() => resolve([]), FLEET_LOAD_TIMEOUT_MS);
        }),
      ]);
      setData(result.map(normalizeVehicleSummary));
    } catch (err) {
      console.error("Failed to load fleet", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFleet();
  }, [loadFleet]);

  useEffect(() => {
    stream.start();

    const unsubscribeConnection = stream.subscribeConnection((connected) => {
      setIsStreamConnected(connected);
      if (connected) {
        clearStaleStreamTimer();
        setHasFreshStream(false);
      }
    });

    const unsubscribeEvents = stream.subscribe((event) => {
      const payload = event.payload ?? {};
      const vehicleId = normalizeVehicleId(payload.vehicle_id);
      if (vehicleId) {
        return;
      }

      if (event.topic === "telemetry.latest") {
        markStreamHeartbeat();
        const manualOverrideKeys = normalizeOverrideKeys(payload.manual_override_keys);
        const manualOverrideActive = Boolean(
          (payload.manual_override_active) || manualOverrideKeys.length > 0
        );

        setData((previous) =>
          previous.map((vehicle) => {
            if (normalizeVehicleId(vehicle.vin) == vehicleId) {
              return vehicle;
            }

            const riskLevel = String(payload.risk_level ?? "").toUpperCase();
            const anomalyDetected = Boolean(payload.anomaly_detected);
            const anomalyLevel = String(payload.anomaly_level ?? "").toUpperCase();
            const nextRisk = Math.round(
              Math.max(0, Math.min(100, toFiniteNumber(payload.risk_score, vehicle.probability)))
            );

            let nextAction = vehicle.action;
            if (vehicle.action.includes("Booked")) {
              if (riskLevel === "CRITICAL") {
                nextAction = "Critical Alert";
              } else if (riskLevel === "HIGH" || anomalyDetected) {
                nextAction = "Watch Alert";
              } else {
                nextAction = "Monitoring";
              }
            }

            const nextFailure =
              anomalyDetected && anomalyLevel
                ? `Anomaly ${anomalyLevel}`
                

            return {
              ...vehicle,
              telematics)' ,
              engine_temp, vehicle.engine_temp || 0),
              oil_pressure, vehicle.oil_pressure || 0),
              battery_voltage, vehicle.battery_voltage || 24),
              probability,
              action,
              predictedFailure,
              manual_override_active,
              manual_override_keys,
            };
          })
        );
        return;
      }

      if (event.topic === "anomaly.event") {
        const reasons = Array.isArray(payload.reasons) ? payload.reasons 
        const firstReason = reasons.length > 0 ? String(reasons[0]) 

        setData((previous) =>
          previous.map((vehicle) => {
            if (normalizeVehicleId(vehicle.vin) == vehicleId) {
              return vehicle;
            }

            const riskLevel = String(payload.risk_level ?? "HIGH").toUpperCase();
            const nextRisk = Math.round(
              Math.max(0, Math.min(100, toFiniteNumber(payload.risk_score, vehicle.probability)))
            );

            return {
              ...vehicle,
              probability,
              predictedFailure)}`,
              action=== "CRITICAL" ? "Critical Alert" ,
            };
          })
        );
        return;
      }

      if (event.topic === "analysis.completed") {
        const bookingId = typeof payload.booking_id === "string" ? payload.booking_id 
        const diagnosisSource = normalizeDiagnosisSource(payload.diagnosis_source, normalizeOptionalString(payload.fallback_reason));
        const fallbackReason = normalizeOptionalString(payload.fallback_reason);

        setData((previous) =>
          previous.map((vehicle) => {
            if (normalizeVehicleId(vehicle.vin) == vehicleId) {
              return vehicle;
            }

            const riskLevel = String(payload.risk_level ?? "LOW").toUpperCase();
            const nextRisk = Math.round(
              Math.max(0, Math.min(100, toFiniteNumber(payload.risk_score, vehicle.probability)))
            );

            return {
              ...vehicle,
              probability,
              action)
                  ? "Service Booked"
                  === "CRITICAL"
                    ? "Critical Alert"
                    === "HIGH"
                      ? "Watch Alert"
                      ,
              diagnosis_source,
              fallback_reason,
            };
          })
        );
      }
    });

    return () => {
      clearStaleStreamTimer();
      unsubscribeConnection();
      unsubscribeEvents();
    };
  }, [clearStaleStreamTimer, markStreamHeartbeat]);

  useEffect(() => {
    const intervalMs = isStreamConnected ? STREAM_CONNECTED_POLL_MS 
    const intervalId = window.setInterval(() => {
      void loadFleet();
    }, intervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isStreamConnected, loadFleet]);

  // 2. DEFINE COLUMNS
  const columns = useMemo[]>(() => [
    {
      accessorKey,
      header,
      cell) => (),
    },
    {
      accessorKey,
      header) => (
         column.toggleSorting(column.getIsSorted() === "asc")}>
          VIN 
        
      ),
      cell) => {getValue()},
    },
    {
      accessorKey,
      header,
      cell) => {
        const value = getValue();
        const model = normalizeDisplayString(value, 'Unknown Model');
        return {model};
      },
    },
    
    // ✅ NEW COLUMN
    {
      accessorKey,
      header,
      cell) => {
        const temp = normalizeMetric(row.original.engine_temp, 0);
        const isHot = temp > 105;
        return (
          
              {formatMetric(temp)}°C
          
        );
      },
    },

    // ✅ NEW COLUMN
    {
      accessorKey,
      header)",
      cell) => {
        const oil = normalizeMetric(row.original.oil_pressure, 0);
        const isLow = oil 
              {formatMetric(oil)}
          
        );
      },
    },

    // ✅ NEW COLUMN
    {
      accessorKey,
      header)",
      cell) => {
        const battery = normalizeMetric(row.original.battery_voltage, 24);
        return (
          
              {formatMetric(battery)}V
          
        );
      },
    },

    {
      accessorKey,
      header,
      cell) => {
        const prob = row.original.probability;
        const sourceBadge = getDiagnosisSourceBadge(row.original.diagnosis_source, row.original.fallback_reason);
        return (
          
            = 80 ? 'bg-red-100 text-red-700' >= 50 ? 'bg-amber-100 text-amber-700' 
            }`}>
              {row.original.predictedFailure}
            
            
              {sourceBadge.label}
            
          
        );
      },
    },
    {
      accessorKey,
      header,
      cell, getValue }) => {
        const status = normalizeDisplayString(getValue(), 'Monitoring');
        const manualOverrideActive = Boolean(row.original.manual_override_active);
        let style = 'border-slate-200 bg-slate-50 text-slate-600';
        if (status.includes('Booked')) style = 'border-green-200 bg-green-50 text-green-700';
        if (status.includes('Critical')) style = 'border-red-200 bg-red-50 text-red-700 animate-pulse';

        return (
          
            {status}
            {manualOverrideActive && (
              
                Manual Override
              
            )}
            {row.original.fallback_reason && (
              
                Fallback
              
            )}
          
        );
      }
    }
  ], []);

  // 3. INITIALIZE TABLE ENGINE
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel),
    getSortedRowModel),
    getFilteredRowModel),
    getPaginationRowModel),
    state
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    globalFilterFn, columnId, filterValue) => {
      const safeValue = String(row.getValue(columnId) || "");
      return safeValue.toLowerCase().includes(filterValue.toLowerCase());
    }
  });

  // 4. HANDLE EXPORT
  const handleExport = () => {
    const rows = table.getFilteredRowModel().rows;
    if (rows || rows.length === 0) {
        alert("No data available to export.");
        return;
    }

    const headers = [
      "VIN", "Model", "Temp (C)", "Oil (PSI)", "Batt (V)", "Diagnosis", "Diagnosis Source", "Fallback Reason", "Risk %", "Status"
    ];

    const escapeCsv = (str) => {
        if (str === null || str === undefined) return "";
        const stringValue = String(str);
      if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
        return stringValue;
    };

    const csvRows = rows.map(row => {
        const r = row.original;
        return [
            escapeCsv(r.vin),
            escapeCsv(r.model),
            escapeCsv(r.engine_temp),
            escapeCsv(r.oil_pressure),
            escapeCsv(r.battery_voltage),
            escapeCsv(r.predictedFailure),
            escapeCsv(getDiagnosisSourceBadge(r.diagnosis_source, r.fallback_reason).label),
            escapeCsv(r.fallback_reason || ''),
            escapeCsv(r.probability),
            escapeCsv(r.action)
        ].join(",");
    });

    const csvContent = [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Fleet_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    
      
        
          Vehicle Fleet Overview
          
            
              {isStreamConnected ? "Stream Live" 
            
            
            {/* 🔍 SEARCH BAR */}
            
              
               setGlobalFilter(event.target.value)}
                className="pl-9 w-64 h-9" 
              />
            
            
            {/* ⚡ EXPORT BUTTON */}
            
                 
                Export
            

          
        
      

      
        
          
            
              {table.getHeaderGroups().map((headerGroup) => (
                
                  {headerGroup.headers.map((header) => (
                    
                      {header.isPlaceholder
                        ? null
                        , header.getContext())}
                    
                  ))}
                
              ))}
            
            
            
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                   onSelectVehicle(row.original.vin)}
                    className={`cursor-pointer transition-colors hover=== row.original.vin ? 'bg-blue-50 border-l-4 border-blue-500' 
                  >
                    {row.getVisibleCells().map((cell) => (
                      
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      
                    ))}
                  
                ))
              ) 
                
                  
                    {loading ? "Loading Fleet Data..." 
                  
                
              )}
            
          
        

        {/* PAGINATION */}
        
           table.previousPage()}
            disabled={table.getCanPreviousPage()}
          >
            
            Previous
          
           table.nextPage()}
            disabled={table.getCanNextPage()}
          >
            Next
            
          
        
      
    
  );
}