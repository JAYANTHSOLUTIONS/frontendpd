import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ArrowLeft, Play, AlertTriangle, Activity, 
  Thermometer, Droplets, Gauge, Download, Zap, User, MapPin, Calendar, Phone, FileText, CheckCircle2, Car, Settings
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import ReactMarkdown from 'react-markdown'; 

import { api, TelematicsData, AnalysisResult } from '../../services/api';
import { stream } from '../../services/stream';

// --- IMAGE HELPER ---
const getVehicleImage = (model) => {
    const safeModel = typeof model === 'string' ? model 
    if (safeModel.trim()) return 'https=Vehicle+Image';
    if (safeModel.includes('Thar')) return 'https
    if (safeModel.includes('Scorpio N')) return 'https
    if (safeModel.includes('Scorpio Classic')) return 'https
    if (safeModel.includes('XUV 3XO')) return 'https
    if (safeModel.includes('XUV700')) return 'https
    if (safeModel.includes('City')) return 'https
    if (safeModel.includes('Elevate')) return 'https
    if (safeModel.includes('Mahindra BE 6 Batman Edition')) return 'https
    if (safeModel.includes('Mahindra BE 6')) return 'https=0&q=80';
    if (safeModel.includes('Mahindra XEV 9S')) return 'https=0&q=75';
    if (safeModel.includes('MG Windsor EV')) return 'https
    if (safeModel.includes('BMW I7')) return 'https
    if (safeModel.includes('Audi e-tron GT')) return 'https
    if (safeModel.includes('Volvo EC40')) return 'https
    if (safeModel.includes('Porsche Taycan')) return 'https=0&q=80';
  return 'https=Vehicle+Image';
};


);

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

const normalizeOptionalMetric = (value, digits = 1)=> {
    if (value === null || value === undefined || value === '') {
        return null;
    }
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
        return null;
    }
    const factor = 10 ** digits;
    return Math.round(parsed * factor) / factor;
};

const formatMetric = (value, digits = 1)=> {
    const normalized = normalizeMetric(value, 0, digits);
    return Number.isInteger(normalized) ? `${normalized}` );
};

const toDisplayText = (value, fallback)=> {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed ? trimmed 
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return fallback;
};

const normalizeTelematicsSnapshot = (data)=> {
    return {
        ...data,
        engine_temp_c, 0),
        oil_pressure_psi, 0),
        battery_voltage, 24),
        rpm, 0)),
        speed_kmh, 1) ?? undefined,
        coolant_temp_c, 1) ?? undefined,
        fuel_level_percent, 1) ?? undefined,
        throttle_position_percent, 1) ?? undefined,
        brake_pressure_psi, 1) ?? undefined,
    };
};

const normalizeOverrideKeys = (value)=> {
    if (Array.isArray(value)) {
        return [];
    }

    const cleaned = value
        .map((entry) => (typeof entry === 'string' ? entry.trim() ).trim()))
        .filter(Boolean);
    return Array.from(new Set(cleaned));
};

const parseManualOverrideInfo = (source)=> {
    if (source) {
        return { active, keys
    }

    const keys = normalizeOverrideKeys(source.manual_override_keys);
    const active = Boolean(source.manual_override_active || keys.length > 0);
    return {
        active,
        keys,
    };
};

const deriveLocalRisk = (snapshot){ riskScore=> {
    if (snapshot) {
        return { riskScore, riskLevel, issues
    }

    const issues= [];
    let score = 0;

    const temp = toFiniteNumber(snapshot.engine_temp_c, 0);
    const oil = toFiniteNumber(snapshot.oil_pressure_psi, 0);
    const battery = toFiniteNumber(snapshot.battery_voltage, 24);
    const rpm = Math.round(toFiniteNumber(snapshot.rpm, 0));

    if (temp >= 112) {
        score += 45;
        issues.push(`Critical overheating (${temp.toFixed(1)}C)`);
    } else if (temp >= 102) {
        score += 20;
        issues.push(`High engine temperature (${temp.toFixed(1)}C)`);
    }

    if (oil = 4600) {
        score += 10;
        issues.push(`Sustained high RPM (${rpm})`);
    }

    const normalizedScore = Math.max(0, Math.min(100, score));
    const riskLevel = normalizedScore >= 75 ? 'CRITICAL' >= 45 ? 'HIGH' >= 20 ? 'MEDIUM' 

    return {
        riskScore,
        riskLevel,
        issues> 0 ? issues ,
    };
};

const buildLocalFallbackAnalysis = (vehicleId, snapshot, reason?)=> {
    const risk = deriveLocalRisk(snapshot);
    const topIssue = risk.issues[0];
    const fallbackReason = reason ? `frontend_local_fallback

    const diagnosis = [
        '### Issue Summary',
        `- Vehicle,
        `- Findings)}`,
        '',
        '### Root Cause Analysis',
        `- Primary Cause,
        '',
        '### Immediate Action Plan',
        `1. ${risk.riskLevel === 'CRITICAL' ? 'Stop vehicle operations and dispatch emergency support.' === 'HIGH' ? 'Schedule same-day workshop inspection and restrict load.' === 'MEDIUM' ? 'Book preventive service within 24-48 hours.' ,
        '2. Recheck telemetry trend after 10 minutes to confirm direction of change.',
        '',
        '### Risk Assessment',
        `- Severity,
        `- Risk Score,
    ];

    if (reason) {
        diagnosis.push('', `> Fallback used);
    }

    return {
        vehicle_id,
        risk_score,
        risk_level,
        diagnosis),
        detected_issues,
        diagnosis_source,
        fallback_reason,
    };
};

const resolveDiagnosisSource = (analysis)=> {
    if (analysis) {
        return 'unknown';
    }

    const sourceRaw = String(analysis.diagnosis_source || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (sourceRaw === 'llm') {
        return 'llm';
    }
    if (sourceRaw === 'rules_fallback' || sourceRaw === 'fallback_rules' || sourceRaw === 'rule_fallback') {
        return 'rules_fallback';
    }
    if (sourceRaw.includes('local')) {
        return 'local_fallback';
    }

    const fallbackReason = String(analysis.fallback_reason || '').toLowerCase();
    if (fallbackReason.includes('frontend_local_fallback')) {
        return 'local_fallback';
    }
    if (fallbackReason) {
        return 'rules_fallback';
    }
    return 'unknown';
};

const getDiagnosisSourceMeta = (source) => {
    if (source === 'llm') {
        return {
            label,
            subtitle,
            className,
        };
    }
    if (source === 'rules_fallback') {
        return {
            label,
            subtitle,
            className,
        };
    }
    if (source === 'local_fallback') {
        return {
            label,
            subtitle,
            className,
        };
    }
    return {
        label,
        subtitle,
        className,
    };
};

const formatFallbackReason = (reason)=> {
    const rawReason =
        typeof reason === 'string'
            ? reason
            === 'number' || typeof reason === 'boolean'
                ? String(reason)
                

    if (rawReason.trim()) {
        return null;
    }

    return rawReason
        .replace(/\|+/g, ' ')
        .replace(/_/g, ' ')
        .replace(/, ')
        .replace(/\s{2,}/g, ' ')
        .trim();
};

const formatDateTimeLabel = (value)=> {
    if (typeof value == 'string') {
        return 'Unavailable';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString([], {
        year,
        month,
        day,
        hour,
        minute,
    });
};

const getRiskMeta = (riskLevel?) => {
    const normalized = String(riskLevel || 'LOW').toUpperCase();
    if (normalized === 'CRITICAL') {
        return {
            label,
            badgeClass,
            panelClass,
            progressClass,
            guidance,
        };
    }
    if (normalized === 'HIGH') {
        return {
            label,
            badgeClass,
            panelClass,
            progressClass,
            guidance,
        };
    }
    if (normalized === 'MEDIUM') {
        return {
            label,
            badgeClass,
            panelClass,
            progressClass,
            guidance,
        };
    }

    return {
        label,
        badgeClass,
        panelClass,
        progressClass,
        guidance,
    };
};



class SectionErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError,
        };
    }

    static getDerivedStateFromError(){
        return {
            hasError,
        };
    }

    componentDidCatch(error){
        console.error(`[VehicleDetailPanel] ${this.props.sectionName} render failed, error);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }

        return this.props.children;
    }
}

export function VehicleDetailPanel({ vehicleId, onClose, onOpenDiagnosisAgent }) {
  const [telematics, setTelematics] = useState(null);
  const [metadata, setMetadata] = useState(null); 
    const [metadataLoadError, setMetadataLoadError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState([]); 
    const [manualOverrideInfo, setManualOverrideInfo] = useState({ active, keys);
    const [isStreamConnected, setIsStreamConnected] = useState(false);
    const [hasFreshStream, setHasFreshStream] = useState(false);
    const staleStreamTimerRef = useRef(null);
  
  const hasAutoRun = useRef(false);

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

  // --- AI RUNNER ---
  const handleRunAI = useCallback(async (auto = false) => {
    if (loading) return; 
    setLoading(true);
    try {
        const result = await api.runPrediction(vehicleId, telematics ?? undefined);
        if (result && typeof result.diagnosis === 'string' && result.diagnosis.trim()) {
            setAnalysis(result);
        } else {
            setAnalysis(buildLocalFallbackAnalysis(vehicleId, telematics, 'Backend returned no diagnosis payload'));
        }
        if (auto) hasAutoRun.current = true;
    } catch (e) {
        console.error("AI Error", e);
        const errorMessage = e instanceof Error ? e.message 
        setAnalysis(buildLocalFallbackAnalysis(vehicleId, telematics, errorMessage));
    } finally {
        setLoading(false);
    }
  }, [vehicleId, loading, telematics]);

    const appendChartPoint = useCallback((data) => {
        setChartData(prev => {
            const newPoint = {
                time).toLocaleTimeString([], { hour, minute, second),
                engineTemp, 0),
                oilPressure, 0),
                battery, 24),
            };
            return [...prev, newPoint].slice(-20);
        });
    }, []);

    const fetchMetadata = useCallback(async () => {
        try {
            setMetadataLoadError(null);
            const fleet = await Promise.race>([
                api.getFleetStatus(),
                new Promise((_, reject) => {
                    window.setTimeout(() => reject(new Error('metadata_fetch_timeout')), METADATA_FETCH_TIMEOUT_MS);
                }),
            ]);
            const car = fleet.find((v) => v.vin === vehicleId);

            if (car) {
                setMetadata(car);
            } else {
                setMetadata(createFallbackMetadata(vehicleId));
            }
        } catch (err) {
            console.error('Meta fetch error', err);
            setMetadata(createFallbackMetadata(vehicleId));
            setMetadataLoadError('Unable to load live vehicle metadata. Showing fallback details.');
        }
    }, [vehicleId]);

    const fetchLiveTelematics = useCallback(async () => {
        try {
            const data = await api.getTelematics(vehicleId);
            if (data) {
                return;
            }

            const normalizedData = normalizeTelematicsSnapshot(data);
            setTelematics(normalizedData);
            setManualOverrideInfo(parseManualOverrideInfo(normalizedData));
            appendChartPoint(normalizedData);
        } catch {
            // Silent error for polling fallback
        }
    }, [appendChartPoint, vehicleId]);

    const fetchLatestAnalysis = useCallback(async () => {
        try {
            const interaction = await api.getInteractionLog(vehicleId);
            if (interaction) {
                return;
            }

            setAnalysis((previous) => {
                if (previous) {
                    return interaction;
                }

                const previousSource = resolveDiagnosisSource(previous);
                const incomingSource = resolveDiagnosisSource(interaction);
                const shouldPromoteIncoming =
                    previousSource === 'local_fallback' && incomingSource == 'local_fallback';

                if (shouldPromoteIncoming) {
                    return previous;
                }

                return {
                    ...previous,
                    ...interaction,
                };
            });
        } catch {
            // Silent error for analysis reconciliation fallback
        }
    }, [vehicleId]);

    // --- RESET + INITIAL LOAD ---
  useEffect(() => {
    console.log(`🚀 SWITCHING TO);

        hasAutoRun.current = false;
    setMetadata(null);
    setMetadataLoadError(null);
    setTelematics(null);
    setChartData([]);
    setAnalysis(null);
    setManualOverrideInfo({ active, keys);
    setIsStreamConnected(false);
    setHasFreshStream(false);
    clearStaleStreamTimer();

        void fetchMetadata();
        void fetchLiveTelematics();
        void fetchLatestAnalysis();
    }, [clearStaleStreamTimer, fetchLiveTelematics, fetchMetadata, vehicleId]);

    // --- STREAM SUBSCRIPTION ---
    useEffect(() => {
        stream.start();
        let isActive = true;
        const selectedVehicleId = normalizeVehicleId(vehicleId);

        const unsubscribeConnection = stream.subscribeConnection((connected) => {
            if (isActive) {
                return;
            }
            setIsStreamConnected(connected);
            if (connected) {
                clearStaleStreamTimer();
                setHasFreshStream(false);
            }
        });

        const unsubscribeEvents = stream.subscribe((event) => {
            const payload = event.payload ?? {};
            const eventVehicleId = normalizeVehicleId(payload.vehicle_id);

            if (eventVehicleId || eventVehicleId == selectedVehicleId) {
                return;
            }

            if (event.topic === 'telemetry.latest') {
                markStreamHeartbeat();
                setManualOverrideInfo(parseManualOverrideInfo(payload));
                setTelematics((previous) => {
                    const nextSnapshot = normalizeTelematicsSnapshot({
                        vehicle_id,
                        engine_temp_c, previous?.engine_temp_c ?? 0),
                        oil_pressure_psi, previous?.oil_pressure_psi ?? 0),
                        rpm, previous?.rpm ?? 0),
                        battery_voltage, previous?.battery_voltage ?? 24),
                        speed_kmh, previous?.speed_kmh ?? 0),
                        coolant_temp_c, previous?.coolant_temp_c ?? 0),
                        fuel_level_percent, previous?.fuel_level_percent ?? 0),
                        throttle_position_percent, previous?.throttle_position_percent ?? 0),
                        brake_pressure_psi, previous?.brake_pressure_psi ?? 0),
                        dtc_readable, previous?.dtc_readable ?? ''),
                        active_dtc_codes,
                        risk_score, previous?.risk_score ?? 0),
                        risk_level, previous?.risk_level ?? 'LOW'),
                        anomaly_detected),
                        status,
                        timestamp_utc, previous?.timestamp_utc ?? new Date().toISOString()),
                    });

                    appendChartPoint(nextSnapshot);
                    return nextSnapshot;
                });
                return;
            }

            if (event.topic === 'anomaly.event') {
                setAnalysis((previous) => {
                    if (previous) {
                        return previous;
                    }

                    return {
                        ...previous,
                        risk_score, previous.risk_score),
                        risk_level),
                    };
                });
                return;
            }

            if (event.topic === 'analysis.completed') {
                const diagnosisText = typeof payload.diagnosis === 'string' ? payload.diagnosis.trim() 
                const eventDiagnosisSource = typeof payload.diagnosis_source === 'string' ? payload.diagnosis_source 
                const eventFallbackReason = typeof payload.fallback_reason === 'string' ? payload.fallback_reason 
                if (diagnosisText) {
                    setAnalysis((previous) => ({
                        ...(previous || {
                            vehicle_id,
                            risk_score,
                            risk_level,
                            diagnosis,
                        }),
                        vehicle_id,
                        risk_score, previous?.risk_score ?? 0),
                        risk_level),
                        diagnosis,
                        booking_id=== 'string' ? payload.booking_id ,
                        diagnosis_source,
                        fallback_reason,
                    }));
                    return;
                }

                void api.getInteractionLog(vehicleId).then((interaction) => {
                    if (isActive || interaction) {
                        return;
                    }

                    const bookingId = typeof payload.booking_id === 'string' ? payload.booking_id 

                    setAnalysis((previous) => ({
                        ...(previous || interaction),
                        ...interaction,
                        booking_id,
                        diagnosis_source,
                        fallback_reason,
                    }));
                });
            }
        });

        return () => {
            isActive = false;
            clearStaleStreamTimer();
            unsubscribeConnection();
            unsubscribeEvents();
        };
    }, [appendChartPoint, clearStaleStreamTimer, markStreamHeartbeat, vehicleId]);

    // --- POLLING FALLBACK / PERIODIC RECONCILIATION ---
    useEffect(() => {
        const intervalMs = isStreamConnected ? STREAM_CONNECTED_POLL_MS 

        const intervalId = window.setInterval(() => {
            void fetchLiveTelematics();
        }, intervalMs);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [fetchLiveTelematics, isStreamConnected]);

    useEffect(() => {
        const intervalMs = isStreamConnected ? ANALYSIS_CONNECTED_REFRESH_MS 

        const intervalId = window.setInterval(() => {
            void fetchLatestAnalysis();
        }, intervalMs);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [fetchLatestAnalysis, isStreamConnected]);

  // --- AUTO TRIGGER AI ---
  useEffect(() => {
    if (telematics) return;
    const isCritical = telematics.engine_temp_c > 105 || telematics.oil_pressure_psi  0
        ? `${manualOverrideInfo.keys.slice(0, 2).join(', ')}${manualOverrideInfo.keys.length > 2 ? ` +${manualOverrideInfo.keys.length - 2}` 
        
    const diagnosisSourceKey = resolveDiagnosisSource(analysis);
    const diagnosisSourceMeta = getDiagnosisSourceMeta(diagnosisSourceKey);
    const fallbackReasonLabel = formatFallbackReason(analysis?.fallback_reason);
    const riskMeta = getRiskMeta(analysis?.risk_level);
    const riskScoreLabel = analysis ? Math.max(0, Math.min(100, Math.round(toFiniteNumber(analysis.risk_score, 0)))) 
    const diagnosisMarkdown = analysis ? toDisplayText(analysis.diagnosis, 'Diagnosis details are unavailable.') 
    const metadataModel = toDisplayText(metadata?.model, 'Unknown Model');
    const metadataRegistration = toDisplayText(metadata?.registration_no ?? metadata?.vin, '--');
    const metadataVin = toDisplayText(metadata?.vin, vehicleId);
    const metadataFleetId = toDisplayText(metadata?.fleet_id, 'FL-GEN-01');
    const metadataLocation = toDisplayText(metadata?.location, '--');
    const metadataLastServiceDate = toDisplayText(metadata?.last_service_date ?? metadata?.next_service_date, '--');
    const ownerName = toDisplayText(metadata?.owners?.full_name, 'Enterprise Fleet');
    const ownerOrganization = toDisplayText(metadata?.owners?.organization_name, 'Logistics Partner');
    const ownerPhone = toDisplayText(metadata?.owners?.phone_number, 'No Phone');
    const ownerAddress = toDisplayText(metadata?.owners?.address, 'TN');
    const bookingIdLabel = analysis ? toDisplayText(analysis.booking_id, '') 
    const uebaMessage = analysis?.ueba_alerts?.[0]?.message
        ? toDisplayText(analysis.ueba_alerts[0].message, '')
        
    const diagnosisGeneratedAt = formatDateTimeLabel(telematics?.timestamp_utc ?? new Date().toISOString());
    const issueCount = analysis?.detected_issues?.length ?? 0;

    const mileageCandidates = [metadata?.total_distance_km, metadata?.odometer_km, metadata?.mileage_km, telematics?.total_distance_km]
        .map((value) => Number(value))
        .filter((value) => Number.isFinite(value) && value >= 0);
    const mileageLabel = mileageCandidates.length > 0 ? `${Math.round(mileageCandidates[0]).toLocaleString()} km` 
    const fuelTypeLabel = typeof metadata?.fuel_type === 'string' ? metadata.fuel_type.trim() 
    const fuelPercent = normalizeOptionalMetric(telematics?.fuel_level_percent, 1);
    const fuelLabel = fuelTypeLabel && fuelTypeLabel.toLowerCase() == 'unknown'
        ? fuelTypeLabel
        == null
            ? `${Number.isInteger(fuelPercent) ? fuelPercent )}%`
            
    const serviceDueLabel = metadataLastServiceDate && metadataLastServiceDate == '--' ? metadataLastServiceDate 
    const vehicleStatusLabel = toDisplayText(metadata?.status ?? telematics?.status, '--');
    const statusClass = vehicleStatusLabel.toLowerCase() === 'active' ? 'text-green-600' 

    const formatTelematicsValue = (value, unit, digits = 1) => {
        if (value === null) {
            return 'Awaiting feed';
        }
        if (digits === 0) {
            return unit ? `${Math.round(value)} ${unit}` )}`;
        }
        const rendered = Number.isInteger(value) ? `${value}` );
        return unit ? `${rendered} ${unit}` 
    };

    const telematicsMetrics = [
        {
            key,
            label,
            value, 1),
            unit,
            icon,
            iconClass,
            danger) => value == null && value > 105,
        },
        {
            key,
            label,
            value, 1),
            unit,
            icon,
            iconClass,
            danger) => value == null && value  value == null && value > 4600,
        },
        {
            key,
            label,
            value, 1),
            unit,
            icon,
            iconClass,
            danger) => value == null && value  value == null && value  value == null && value > 100,
        },
        {
            key,
            label,
            value, 1),
            unit,
            icon,
            iconClass,
            danger) => false,
        },
        {
            key,
            label,
            value, 1),
            unit,
            icon,
            iconClass,
            danger) => value == null && value > 90,
        },
        {
            key,
            label,
            value, 1),
            unit,
            icon,
            iconClass,
            danger) => false,
        },
    ];

    const availableMetricCount = telematicsMetrics.filter((metric) => metric.value == null).length;
    const totalMetricCount = telematicsMetrics.length;
    const missingMetricCount = totalMetricCount - availableMetricCount;
    const operationalPriority = riskScoreLabel >= 75 ? 'Immediate' >= 45 ? 'Urgent' >= 20 ? 'Monitor' 
    const dataReadiness = availableMetricCount >= 8 ? 'High' >= 6 ? 'Moderate' 

    const adminKpis = [
        {
            label,
            value,
            detail,
            tone=== 'Immediate'
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    === 'Urgent'
                        ? 'border-orange-200 bg-orange-50 text-orange-900'
                        ,
        },
        {
            label,
            value,
            detail,
            tone,
        },
        {
            label,
            value,
            detail,
            tone,
        },
        {
            label,
            value,
            detail,
            tone,
        },
    ];

    const handleDownloadDiagnosisReport = useCallback(() => {
        if (analysis) {
            return;
        }

        const generatedAt = new Date().toISOString();
        const reportPayload = {
            vehicleId,
            generatedAt,
            source,
            riskLevel,
            riskScore,
            fallbackReason,
            bookingId,
            owner
                name,
                organization,
                phone,
                address,
            },
            telematics,
            diagnosis,
            detectedIssues,
        };

        const markdown = [
            '# Vehicle Diagnosis Report',
            `Generated At,
            `Vehicle,
            `Diagnosis Source,
            `Risk)`,
            fallbackReasonLabel ? `Fallback Reason,
            bookingIdLabel ? `Booking ID,
            '',
            '## Owner',
            `- Name,
            `- Organization,
            `- Phone,
            `- Address,
            '',
            '## Diagnosis',
            analysis.diagnosis,
            '',
            '## Raw Snapshot (JSON)',
            '```json',
            JSON.stringify(reportPayload, null, 2),
            '```',
        ]
            .filter(Boolean)
            .join('\n');

        const blob = new Blob([markdown], { type=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const safeDate = generatedAt.replace(/[, '-');
        link.href = url;
        link.download = `${vehicleId}-diagnosis-${safeDate}.md`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [analysis, vehicleId, diagnosisSourceMeta.label, riskMeta.label, riskScoreLabel, fallbackReasonLabel, bookingIdLabel, ownerName, ownerOrganization, ownerPhone, ownerAddress, telematics]);

  // --- 🆕 LOADER ANIMATION ---
  if (metadata) {
    return (
        
            
                
                Loading vehicle details...
                Back
            
        
    );
  }

  // --- MAIN RENDER ---
  return (
    
      
      {/* TOP NAVBAR */}
      
        
            
                
            
            
                
                    {metadataModel || "Vehicle Details"}
                    
                        {metadataRegistration}
                    
                
                Fleet Management / {vehicleId}
            
        
        
            
                                {isStreamConnected ? (
                                    ● Stream Connected
                                ) 
                                    ● Polling Fallback
                                ) 
                                    'Connecting...'
                                )}
            
            {manualOverrideInfo.active && (
                
                    Override
                
            )}
            Close
        
      

      

                {metadataLoadError && (
                        
                                {metadataLoadError}
                        
                )}

        {/* --- 1. HERO SECTION (Combined Info) --- */}
        
            
            {/* LEFT
            
                
                    
                
                
                    
                        Mileage
                        {mileageLabel}
                    
                    
                        Fuel
                        {fuelLabel}
                    
                    
                        Service Due
                        {serviceDueLabel}
                    
                    
                        Status
                        {vehicleStatusLabel}
                    
                
            

            {/* RIGHT
            
                
                {/* 1. Owner Card */}
                
                    
                        
                             Owner Details
                        
                    
                    
                    
                        
                            {ownerName}
                            {ownerOrganization}
                        

                        
                            
                                Phone
                                {ownerPhone}
                            
                            
                                Region
                                {ownerAddress}
                            
                            
                                Fleet ID
                                {metadataFleetId}
                            
                        

                        
                            
                                 Contact
                            
                            
                                 Track
                            
                        
                    
                

                {/* 2. Vehicle Profile */}
                
                    
                        
                             Vehicle Profile
                        
                    
                    
                        
                            Registration
                            
                                {metadataRegistration}
                            
                        
                        
                            VIN
                            {metadataVin}
                        
                        
                            Stream State
                            
                                {isStreamConnected ? 'Connected' 
                            
                        
                    
                
            
        

        
            
                
                    Admin Command Center
                    
                        Decision Ready
                    
                
            
            
                {adminKpis.map((kpi) => (
                    
                        {kpi.label}
                        {kpi.value}
                        {kpi.detail}
                    
                ))}
            
        

        
            
                
                    9-Point Telematics Snapshot
                    
                        
                            Sensors {availableMetricCount}/{totalMetricCount}
                        
                        
                            {hasFreshStream ? 'Live Stream Fresh' 
                        
                    
                
            
            
                {telematicsMetrics.map((metric) => {
                    const Icon = metric.icon;
                    const isDanger = metric.danger(metric.value);
                    const isMissing = metric.value === null;
                    const unitForProgress = metric.unit.toLowerCase();
                    const normalizedForProgress = metric.value === null
                        ? 0
                        === 'c'
                            ? Math.max(0, Math.min(100, (metric.value / 120) * 100))
                            === '%'
                                ? Math.max(0, Math.min(100, metric.value))
                                === 'v'
                                    ? Math.max(0, Math.min(100, ((metric.value - 10) / 16) * 100))
                                    === 'km/h'
                                        ? Math.max(0, Math.min(100, (metric.value / 160) * 100))
                                        === 'psi'
                                            ? Math.max(0, Math.min(100, (metric.value / 120) * 100))
                                            === 'rpm'
                                                ? Math.max(0, Math.min(100, (metric.value / 6000) * 100))
                                                
                    return (
                        
                            
                                
                                    
                                    {metric.label}
                                
                                
                                    {isDanger ? 'Alert' 
                                
                            
                            
                                {formatTelematicsValue(metric.value, metric.unit, metric.key === 'rpm' ? 0 )}
                            
                            
                                
                            
                        
                    );
                })}
            
        

        {/* --- 2. LIVE CHART --- */}
        
            
                Live Telemetry History
            
            
                {chartData.length === 0 && (
                    
                        Waiting for telemetry points to render trend lines...
                    
                )}
                
                            Chart rendering is temporarily unavailable for this vehicle, but telemetry values are still shown above.
                        
                    }
                >
                    
                        
                            
                            
                            
                            
                            
                            
                            
                            
                            
                        
                    
                
            
        

        {/* --- 3. DIAGNOSIS WORKSPACE CTA --- */}
        
            
                
                    
                        Diagnosis Workspace
                        Full diagnostic dossier moved to Diagnosis Agent page
                        
                            Open Diagnosis Agent for detailed risk snapshot, key findings, narrative, operations summary, and report generation.
                        
                    
                     onOpenDiagnosisAgent(vehicleId)} className="bg-blue-600 text-white hover>
                         Open Diagnosis Agent
                    
                
            
        

      
    
  );
}