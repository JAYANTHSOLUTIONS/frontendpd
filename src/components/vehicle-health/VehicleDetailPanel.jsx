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
    const safeModel = typeof model === 'string' ? model : '';
    if (!safeModel.trim()) return 'https://via.placeholder.com/800x400?text=Vehicle+Image';
    if (safeModel.includes('Thar')) return 'https://i.pinimg.com/736x/e6/60/40/e660403a381aad173d1badfef26f4940.jpg';
    if (safeModel.includes('Scorpio N')) return 'https://i.pinimg.com/1200x/c6/8c/93/c68c93824a95b83b4dbe91427aac8d1a.jpg';
    if (safeModel.includes('Scorpio Classic')) return 'https://i.pinimg.com/736x/f2/cf/5e/f2cf5ef4e4b51d29e3420fc32105c3ca.jpg';
    if (safeModel.includes('XUV 3XO')) return 'https://i.pinimg.com/736x/ef/63/1a/ef631aa7b136ab89aa3b9032ca948ca9.jpg';
    if (safeModel.includes('XUV700')) return 'https://i.pinimg.com/736x/8e/17/c3/8e17c39f9b780e88a10c2044b838f61e.jpg';
    if (safeModel.includes('City')) return 'https://i.pinimg.com/1200x/4c/87/2c/4c872ce00a4f8356cefb005088f3b8bf.jpg';
    if (safeModel.includes('Elevate')) return 'https://i.pinimg.com/1200x/a6/42/c4/a642c4eaf195c46ef3adbc1e13dac0e4.jpg';
    if (safeModel.includes('Mahindra BE 6 Batman Edition')) return 'https://i.pinimg.com/736x/dc/5d/d1/dc5dd16571c1d804e9a4ef969e115112.jpg';
    if (safeModel.includes('Mahindra BE 6')) return 'https://imgd.aeplcdn.com/664x374/n/cw/ec/131825/be-6-exterior-right-front-three-quarter-6.png?isig=0&q=80';
    if (safeModel.includes('Mahindra XEV 9S')) return 'https://imgd.aeplcdn.com/642x361/n/cw/ec/212003/xev9s-exterior-right-front-three-quarter-11.png?isig=0&q=75';
    if (safeModel.includes('MG Windsor EV')) return 'https://i.pinimg.com/1200x/2d/ae/65/2dae657c7e74c1cd01784dad041799a7.jpg';
    if (safeModel.includes('BMW I7')) return 'https://i.pinimg.com/736x/c7/dd/87/c7dd874870c2da409fb6bf4bfb90e94d.jpg';
    if (safeModel.includes('Audi e-tron GT')) return 'https://i.pinimg.com/736x/f8/35/a3/f835a3db74f463fc1d221028f6de05d3.jpg';
    if (safeModel.includes('Volvo EC40')) return 'https://i.pinimg.com/1200x/dc/81/00/dc81008bc6afb0a656d508aad5103ff6.jpg';
    if (safeModel.includes('Porsche Taycan')) return 'https://imgd.aeplcdn.com/664x374/n/cw/ec/45063/taycan-exterior-right-front-three-quarter-6.png?isig=0&q=80';
  return 'https://via.placeholder.com/800x400?text=Vehicle+Image';
};


);

const normalizeVehicleId = (value): string => {
    if (typeof value !== 'string') {
        return '';
    }
    return value.trim().toUpperCase();
};

const toFiniteNumber = (value, fallback): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeMetric = (value, fallback, digits = 1): number => {
    const parsed = toFiniteNumber(value, fallback);
    const factor = 10 ** digits;
    return Math.round(parsed * factor) / factor;
};

const normalizeOptionalMetric = (value, digits = 1): number | null => {
    if (value === null || value === undefined || value === '') {
        return null;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
        return null;
    }
    const factor = 10 ** digits;
    return Math.round(parsed * factor) / factor;
};

const formatMetric = (value, digits = 1): string => {
    const normalized = normalizeMetric(value, 0, digits);
    return Number.isInteger(normalized) ? `${normalized}` : normalized.toFixed(digits);
};

const toDisplayText = (value, fallback): string => {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed ? trimmed : fallback;
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return fallback;
};

const normalizeTelematicsSnapshot = (data): TelematicsData => {
    return {
        ...data,
        engine_temp_c: normalizeMetric(data.engine_temp_c, 0),
        oil_pressure_psi: normalizeMetric(data.oil_pressure_psi, 0),
        battery_voltage: normalizeMetric(data.battery_voltage, 24),
        rpm: Math.round(toFiniteNumber(data.rpm, 0)),
        speed_kmh: normalizeOptionalMetric(data.speed_kmh, 1) ?? undefined,
        coolant_temp_c: normalizeOptionalMetric(data.coolant_temp_c, 1) ?? undefined,
        fuel_level_percent: normalizeOptionalMetric(data.fuel_level_percent, 1) ?? undefined,
        throttle_position_percent: normalizeOptionalMetric(data.throttle_position_percent, 1) ?? undefined,
        brake_pressure_psi: normalizeOptionalMetric(data.brake_pressure_psi, 1) ?? undefined,
    };
};

const normalizeOverrideKeys = (value): string[] => {
    if (!Array.isArray(value)) {
        return [];
    }

    const cleaned = value
        .map((entry) => (typeof entry === 'string' ? entry.trim() : String(entry).trim()))
        .filter(Boolean);
    return Array.from(new Set(cleaned));
};

const parseManualOverrideInfo = (source: Record | null | undefined): ManualOverrideInfo => {
    if (!source) {
        return { active: false, keys: [] };
    }

    const keys = normalizeOverrideKeys(source.manual_override_keys);
    const active = Boolean(source.manual_override_active || keys.length > 0);
    return {
        active,
        keys: active ? keys : [],
    };
};

const deriveLocalRisk = (snapshot: TelematicsData | null): { riskScore: number; riskLevel: string; issues: string[] } => {
    if (!snapshot) {
        return { riskScore: 0, riskLevel: 'LOW', issues: ['Telemetry unavailable'] };
    }

    const issues: string[] = [];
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
    const riskLevel = normalizedScore >= 75 ? 'CRITICAL' : normalizedScore >= 45 ? 'HIGH' : normalizedScore >= 20 ? 'MEDIUM' : 'LOW';

    return {
        riskScore: normalizedScore,
        riskLevel,
        issues: issues.length > 0 ? issues : ['No critical anomaly detected in latest telemetry'],
    };
};

const buildLocalFallbackAnalysis = (vehicleId, snapshot: TelematicsData | null, reason?: string): AnalysisResult => {
    const risk = deriveLocalRisk(snapshot);
    const topIssue = risk.issues[0];
    const fallbackReason = reason ? `frontend_local_fallback: ${reason}` : 'frontend_local_fallback';

    const diagnosis = [
        '### Issue Summary',
        `- Vehicle: ${vehicleId}`,
        `- Findings: ${risk.issues.join('; ')}`,
        '',
        '### Root Cause Analysis',
        `- Primary Cause: ${topIssue}`,
        '',
        '### Immediate Action Plan',
        `1. ${risk.riskLevel === 'CRITICAL' ? 'Stop vehicle operations and dispatch emergency support.' : risk.riskLevel === 'HIGH' ? 'Schedule same-day workshop inspection and restrict load.' : risk.riskLevel === 'MEDIUM' ? 'Book preventive service within 24-48 hours.' : 'Continue routine monitoring and maintenance.'}`,
        '2. Recheck telemetry trend after 10 minutes to confirm direction of change.',
        '',
        '### Risk Assessment',
        `- Severity: ${risk.riskLevel}`,
        `- Risk Score: ${risk.riskScore}`,
    ];

    if (reason) {
        diagnosis.push('', `> Fallback used: ${reason}`);
    }

    return {
        vehicle_id: vehicleId,
        risk_score: risk.riskScore,
        risk_level: risk.riskLevel,
        diagnosis: diagnosis.join('\n'),
        detected_issues: risk.issues,
        diagnosis_source: 'local_fallback',
        fallback_reason: fallbackReason,
    };
};

const resolveDiagnosisSource = (analysis: AnalysisResult | null): DiagnosisSourceKey => {
    if (!analysis) {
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
            label: 'LLM Diagnosis',
            subtitle: 'Generated by model-assisted agent reasoning.',
            className: '!border-emerald-300 !bg-emerald-100 !text-emerald-900',
        };
    }
    if (source === 'rules_fallback') {
        return {
            label: 'Rules Fallback',
            subtitle: 'Generated by deterministic backend fallback logic.',
            className: '!border-amber-300 !bg-amber-100 !text-amber-900',
        };
    }
    if (source === 'local_fallback') {
        return {
            label: 'Local Fallback',
            subtitle: 'Generated in browser due to backend response failure.',
            className: '!border-sky-300 !bg-sky-100 !text-sky-900',
        };
    }
    return {
        label: 'Source Pending',
        subtitle: 'Diagnosis source metadata not available yet.',
        className: '!border-slate-300 !bg-slate-100 !text-slate-900',
    };
};

const formatFallbackReason = (reason): string | null => {
    const rawReason =
        typeof reason === 'string'
            ? reason
            : typeof reason === 'number' || typeof reason === 'boolean'
                ? String(reason)
                : '';

    if (!rawReason.trim()) {
        return null;
    }

    return rawReason
        .replace(/\|+/g, ' ')
        .replace(/_/g, ' ')
        .replace(/:+/g, ': ')
        .replace(/\s{2,}/g, ' ')
        .trim();
};

const formatDateTimeLabel = (value): string => {
    if (typeof value !== 'string') {
        return 'Unavailable';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const getRiskMeta = (riskLevel?: string) => {
    const normalized = String(riskLevel || 'LOW').toUpperCase();
    if (normalized === 'CRITICAL') {
        return {
            label: 'CRITICAL',
            badgeClass: '!border-rose-300 !bg-rose-100 !text-rose-900',
            panelClass: 'border-rose-200 bg-rose-50 text-rose-900',
            progressClass: 'bg-rose-500',
            guidance: 'Immediate stop and emergency support required.',
        };
    }
    if (normalized === 'HIGH') {
        return {
            label: 'HIGH',
            badgeClass: '!border-orange-300 !bg-orange-100 !text-orange-900',
            panelClass: 'border-orange-200 bg-orange-50 text-orange-900',
            progressClass: 'bg-orange-500',
            guidance: 'Urgent workshop check recommended today.',
        };
    }
    if (normalized === 'MEDIUM') {
        return {
            label: 'MEDIUM',
            badgeClass: '!border-amber-300 !bg-amber-100 !text-amber-900',
            panelClass: 'border-amber-200 bg-amber-50 text-amber-900',
            progressClass: 'bg-amber-500',
            guidance: 'Schedule preventive service in 24-48 hours.',
        };
    }

    return {
        label: 'LOW',
        badgeClass: '!border-emerald-300 !bg-emerald-100 !text-emerald-900',
        panelClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
        progressClass: 'bg-emerald-500',
        guidance: 'Continue monitoring under normal operations.',
    };
};



class SectionErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
        };
    }

    static getDerivedStateFromError(): SectionErrorBoundaryState {
        return {
            hasError: true,
        };
    }

    componentDidCatch(error): void {
        console.error(`[VehicleDetailPanel] ${this.props.sectionName} render failed:`, error);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }

        return this.props.children;
    }
}

export function VehicleDetailPanel({ vehicleId, onClose, onOpenDiagnosisAgent }: VehicleDetailPanelProps) {
  const [telematics, setTelematics] = useState(null);
  const [metadata, setMetadata] = useState(null); 
    const [metadataLoadError, setMetadataLoadError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState([]); 
    const [manualOverrideInfo, setManualOverrideInfo] = useState({ active: false, keys: [] });
    const [isStreamConnected, setIsStreamConnected] = useState(false);
    const [hasFreshStream, setHasFreshStream] = useState(false);
    const staleStreamTimerRef = useRef(null);
  
  const hasAutoRun = useRef(false);

    const clearStaleStreamTimer = useCallback(() => {
        if (staleStreamTimerRef.current !== null) {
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
        const errorMessage = e instanceof Error ? e.message : 'Prediction request failed';
        setAnalysis(buildLocalFallbackAnalysis(vehicleId, telematics, errorMessage));
    } finally {
        setLoading(false);
    }
  }, [vehicleId, loading, telematics]);

    const appendChartPoint = useCallback((data) => {
        setChartData(prev => {
            const newPoint = {
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                engineTemp: normalizeMetric(data.engine_temp_c, 0),
                oilPressure: normalizeMetric(data.oil_pressure_psi, 0),
                battery: normalizeMetric(data.battery_voltage, 24),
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
            if (!data) {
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
            if (!interaction) {
                return;
            }

            setAnalysis((previous) => {
                if (!previous) {
                    return interaction;
                }

                const previousSource = resolveDiagnosisSource(previous);
                const incomingSource = resolveDiagnosisSource(interaction);
                const shouldPromoteIncoming =
                    previousSource === 'local_fallback' && incomingSource !== 'local_fallback';

                if (!shouldPromoteIncoming) {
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
    console.log(`🚀 SWITCHING TO: ${vehicleId}`);

        hasAutoRun.current = false;
    setMetadata(null);
    setMetadataLoadError(null);
    setTelematics(null);
    setChartData([]);
    setAnalysis(null);
    setManualOverrideInfo({ active: false, keys: [] });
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
            if (!isActive) {
                return;
            }
            setIsStreamConnected(connected);
            if (!connected) {
                clearStaleStreamTimer();
                setHasFreshStream(false);
            }
        });

        const unsubscribeEvents = stream.subscribe((event) => {
            const payload = event.payload ?? {};
            const eventVehicleId = normalizeVehicleId(payload.vehicle_id);

            if (!eventVehicleId || eventVehicleId !== selectedVehicleId) {
                return;
            }

            if (event.topic === 'telemetry.latest') {
                markStreamHeartbeat();
                setManualOverrideInfo(parseManualOverrideInfo(payload));
                setTelematics((previous) => {
                    const nextSnapshot = normalizeTelematicsSnapshot({
                        vehicle_id: eventVehicleId,
                        engine_temp_c: toFiniteNumber(payload.engine_temp_c, previous?.engine_temp_c ?? 0),
                        oil_pressure_psi: toFiniteNumber(payload.oil_pressure_psi, previous?.oil_pressure_psi ?? 0),
                        rpm: toFiniteNumber(payload.rpm, previous?.rpm ?? 0),
                        battery_voltage: toFiniteNumber(payload.battery_voltage, previous?.battery_voltage ?? 24),
                        speed_kmh: toFiniteNumber(payload.speed_kmh, previous?.speed_kmh ?? 0),
                        coolant_temp_c: toFiniteNumber(payload.coolant_temp_c, previous?.coolant_temp_c ?? 0),
                        fuel_level_percent: toFiniteNumber(payload.fuel_level_percent, previous?.fuel_level_percent ?? 0),
                        throttle_position_percent: toFiniteNumber(payload.throttle_position_percent, previous?.throttle_position_percent ?? 0),
                        brake_pressure_psi: toFiniteNumber(payload.brake_pressure_psi, previous?.brake_pressure_psi ?? 0),
                        dtc_readable: toDisplayText(payload.dtc_readable, previous?.dtc_readable ?? ''),
                        active_dtc_codes: previous?.active_dtc_codes,
                        risk_score: toFiniteNumber(payload.risk_score, previous?.risk_score ?? 0),
                        risk_level: toDisplayText(payload.risk_level, previous?.risk_level ?? 'LOW'),
                        anomaly_detected: Boolean(payload.anomaly_detected ?? previous?.anomaly_detected),
                        status: previous?.status ?? 'Streaming',
                        timestamp_utc: toDisplayText(payload.timestamp_utc, previous?.timestamp_utc ?? new Date().toISOString()),
                    });

                    appendChartPoint(nextSnapshot);
                    return nextSnapshot;
                });
                return;
            }

            if (event.topic === 'anomaly.event') {
                setAnalysis((previous) => {
                    if (!previous) {
                        return previous;
                    }

                    return {
                        ...previous,
                        risk_score: toFiniteNumber(payload.risk_score, previous.risk_score),
                        risk_level: String(payload.risk_level ?? previous.risk_level),
                    };
                });
                return;
            }

            if (event.topic === 'analysis.completed') {
                const diagnosisText = typeof payload.diagnosis === 'string' ? payload.diagnosis.trim() : '';
                const eventDiagnosisSource = typeof payload.diagnosis_source === 'string' ? payload.diagnosis_source : undefined;
                const eventFallbackReason = typeof payload.fallback_reason === 'string' ? payload.fallback_reason : undefined;
                if (diagnosisText) {
                    setAnalysis((previous) => ({
                        ...(previous || {
                            vehicle_id: eventVehicleId,
                            risk_score: 0,
                            risk_level: 'LOW',
                            diagnosis: diagnosisText,
                        }),
                        vehicle_id: eventVehicleId,
                        risk_score: toFiniteNumber(payload.risk_score, previous?.risk_score ?? 0),
                        risk_level: String(payload.risk_level ?? previous?.risk_level ?? 'LOW'),
                        diagnosis: diagnosisText,
                        booking_id: typeof payload.booking_id === 'string' ? payload.booking_id : previous?.booking_id,
                        diagnosis_source: eventDiagnosisSource || previous?.diagnosis_source,
                        fallback_reason: eventFallbackReason || previous?.fallback_reason,
                    }));
                    return;
                }

                void api.getInteractionLog(vehicleId).then((interaction) => {
                    if (!isActive || !interaction) {
                        return;
                    }

                    const bookingId = typeof payload.booking_id === 'string' ? payload.booking_id : interaction.booking_id;

                    setAnalysis((previous) => ({
                        ...(previous || interaction),
                        ...interaction,
                        booking_id: bookingId,
                        diagnosis_source: eventDiagnosisSource || interaction.diagnosis_source || previous?.diagnosis_source,
                        fallback_reason: eventFallbackReason || interaction.fallback_reason || previous?.fallback_reason,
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
        const intervalMs = isStreamConnected ? STREAM_CONNECTED_POLL_MS : STREAM_FALLBACK_POLL_MS;

        const intervalId = window.setInterval(() => {
            void fetchLiveTelematics();
        }, intervalMs);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [fetchLiveTelematics, isStreamConnected]);

    useEffect(() => {
        const intervalMs = isStreamConnected ? ANALYSIS_CONNECTED_REFRESH_MS : ANALYSIS_FALLBACK_REFRESH_MS;

        const intervalId = window.setInterval(() => {
            void fetchLatestAnalysis();
        }, intervalMs);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [fetchLatestAnalysis, isStreamConnected]);

  // --- AUTO TRIGGER AI ---
  useEffect(() => {
    if (!telematics) return;
    const isCritical = telematics.engine_temp_c > 105 || telematics.oil_pressure_psi  0
        ? `${manualOverrideInfo.keys.slice(0, 2).join(', ')}${manualOverrideInfo.keys.length > 2 ? ` +${manualOverrideInfo.keys.length - 2}` : ''}`
        : 'Manual Override Active';
    const diagnosisSourceKey = resolveDiagnosisSource(analysis);
    const diagnosisSourceMeta = getDiagnosisSourceMeta(diagnosisSourceKey);
    const fallbackReasonLabel = formatFallbackReason(analysis?.fallback_reason);
    const riskMeta = getRiskMeta(analysis?.risk_level);
    const riskScoreLabel = analysis ? Math.max(0, Math.min(100, Math.round(toFiniteNumber(analysis.risk_score, 0)))) : 0;
    const diagnosisMarkdown = analysis ? toDisplayText(analysis.diagnosis, 'Diagnosis details are unavailable.') : '';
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
    const bookingIdLabel = analysis ? toDisplayText(analysis.booking_id, '') : '';
    const uebaMessage = analysis?.ueba_alerts?.[0]?.message
        ? toDisplayText(analysis.ueba_alerts[0].message, '')
        : '';
    const diagnosisGeneratedAt = formatDateTimeLabel(telematics?.timestamp_utc ?? new Date().toISOString());
    const issueCount = analysis?.detected_issues?.length ?? 0;

    const mileageCandidates = [metadata?.total_distance_km, metadata?.odometer_km, metadata?.mileage_km, telematics?.total_distance_km]
        .map((value) => Number(value))
        .filter((value) => Number.isFinite(value) && value >= 0);
    const mileageLabel = mileageCandidates.length > 0 ? `${Math.round(mileageCandidates[0]).toLocaleString()} km` : '--';
    const fuelTypeLabel = typeof metadata?.fuel_type === 'string' ? metadata.fuel_type.trim() : '';
    const fuelPercent = normalizeOptionalMetric(telematics?.fuel_level_percent, 1);
    const fuelLabel = fuelTypeLabel && fuelTypeLabel.toLowerCase() !== 'unknown'
        ? fuelTypeLabel
        : fuelPercent !== null
            ? `${Number.isInteger(fuelPercent) ? fuelPercent : fuelPercent.toFixed(1)}%`
            : '--';
    const serviceDueLabel = metadataLastServiceDate && metadataLastServiceDate !== '--' ? metadataLastServiceDate : '--';
    const vehicleStatusLabel = toDisplayText(metadata?.status ?? telematics?.status, '--');
    const statusClass = vehicleStatusLabel.toLowerCase() === 'active' ? 'text-green-600' : 'text-slate-900';

    const formatTelematicsValue = (value: number | null, unit, digits = 1) => {
        if (value === null) {
            return 'Awaiting feed';
        }
        if (digits === 0) {
            return unit ? `${Math.round(value)} ${unit}` : `${Math.round(value)}`;
        }
        const rendered = Number.isInteger(value) ? `${value}` : value.toFixed(digits);
        return unit ? `${rendered} ${unit}` : rendered;
    };

    const telematicsMetrics = [
        {
            key: 'engine_temp_c',
            label: 'Engine Temp',
            value: normalizeOptionalMetric(telematics?.engine_temp_c, 1),
            unit: 'C',
            icon,
            iconClass: 'text-rose-500',
            danger: (value: number | null) => value !== null && value > 105,
        },
        {
            key: 'oil_pressure_psi',
            label: 'Oil Pressure',
            value: normalizeOptionalMetric(telematics?.oil_pressure_psi, 1),
            unit: 'PSI',
            icon,
            iconClass: 'text-amber-500',
            danger: (value: number | null) => value !== null && value  value !== null && value > 4600,
        },
        {
            key: 'battery_voltage',
            label: 'Battery',
            value: normalizeOptionalMetric(telematics?.battery_voltage, 1),
            unit: 'V',
            icon,
            iconClass: 'text-yellow-500',
            danger: (value: number | null) => value !== null && value  value !== null && value  value !== null && value > 100,
        },
        {
            key: 'speed_kmh',
            label: 'Speed',
            value: normalizeOptionalMetric(telematics?.speed_kmh, 1),
            unit: 'km/h',
            icon,
            iconClass: 'text-indigo-500',
            danger: () => false,
        },
        {
            key: 'throttle_position_percent',
            label: 'Throttle',
            value: normalizeOptionalMetric(telematics?.throttle_position_percent, 1),
            unit: '%',
            icon,
            iconClass: 'text-cyan-500',
            danger: (value: number | null) => value !== null && value > 90,
        },
        {
            key: 'brake_pressure_psi',
            label: 'Brake Pressure',
            value: normalizeOptionalMetric(telematics?.brake_pressure_psi, 1),
            unit: 'PSI',
            icon,
            iconClass: 'text-orange-500',
            danger: () => false,
        },
    ];

    const availableMetricCount = telematicsMetrics.filter((metric) => metric.value !== null).length;
    const totalMetricCount = telematicsMetrics.length;
    const missingMetricCount = totalMetricCount - availableMetricCount;
    const operationalPriority = riskScoreLabel >= 75 ? 'Immediate' : riskScoreLabel >= 45 ? 'Urgent' : riskScoreLabel >= 20 ? 'Monitor' : 'Routine';
    const dataReadiness = availableMetricCount >= 8 ? 'High' : availableMetricCount >= 6 ? 'Moderate' : 'Low';

    const adminKpis = [
        {
            label: 'Operational Priority',
            value: operationalPriority,
            detail: `Risk ${riskMeta.label}`,
            tone:
                operationalPriority === 'Immediate'
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : operationalPriority === 'Urgent'
                        ? 'border-orange-200 bg-orange-50 text-orange-900'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-900',
        },
        {
            label: 'Live Data Coverage',
            value: `${availableMetricCount}/${totalMetricCount}`,
            detail: `${missingMetricCount} missing metrics`,
            tone: 'border-sky-200 bg-sky-50 text-sky-900',
        },
        {
            label: 'Diagnosis Confidence',
            value: diagnosisSourceMeta.label,
            detail: fallbackReasonLabel ? 'Fallback active' : 'Primary path',
            tone: fallbackReasonLabel ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-indigo-200 bg-indigo-50 text-indigo-900',
        },
        {
            label: 'Data Readiness',
            value: dataReadiness,
            detail: isStreamConnected ? 'Realtime stream connected' : 'Polling fallback mode',
            tone: isStreamConnected ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-100 text-slate-800',
        },
    ];

    const handleDownloadDiagnosisReport = useCallback(() => {
        if (!analysis) {
            return;
        }

        const generatedAt = new Date().toISOString();
        const reportPayload = {
            vehicleId,
            generatedAt,
            source: diagnosisSourceMeta.label,
            riskLevel: riskMeta.label,
            riskScore: riskScoreLabel,
            fallbackReason: fallbackReasonLabel,
            bookingId: bookingIdLabel || null,
            owner: {
                name: ownerName,
                organization: ownerOrganization,
                phone: ownerPhone,
                address: ownerAddress,
            },
            telematics,
            diagnosis: analysis.diagnosis,
            detectedIssues: analysis.detected_issues || [],
        };

        const markdown = [
            '# Vehicle Diagnosis Report',
            `Generated At: ${generatedAt}`,
            `Vehicle: ${vehicleId}`,
            `Diagnosis Source: ${diagnosisSourceMeta.label}`,
            `Risk: ${riskMeta.label} (${riskScoreLabel}/100)`,
            fallbackReasonLabel ? `Fallback Reason: ${fallbackReasonLabel}` : '',
            bookingIdLabel ? `Booking ID: ${bookingIdLabel}` : '',
            '',
            '## Owner',
            `- Name: ${ownerName}`,
            `- Organization: ${ownerOrganization}`,
            `- Phone: ${ownerPhone}`,
            `- Address: ${ownerAddress}`,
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

        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const safeDate = generatedAt.replace(/[:.]/g, '-');
        link.href = url;
        link.download = `${vehicleId}-diagnosis-${safeDate}.md`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [analysis, vehicleId, diagnosisSourceMeta.label, riskMeta.label, riskScoreLabel, fallbackReasonLabel, bookingIdLabel, ownerName, ownerOrganization, ownerPhone, ownerAddress, telematics]);

  // --- 🆕 LOADER ANIMATION ---
  if (!metadata) {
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
                                ) : telematics ? (
                                    ● Polling Fallback
                                ) : (
                                    'Connecting...'
                                )}
            
            {manualOverrideInfo.active && (
                
                    Override: {manualOverrideLabel}
                
            )}
            Close
        
      

      

                {metadataLoadError && (
                        
                                {metadataLoadError}
                        
                )}

        {/* --- 1. HERO SECTION (Combined Info) --- */}
        
            
            {/* LEFT: CAR IMAGE & STATS */}
            
                
                    
                
                
                    
                        Mileage
                        {mileageLabel}
                    
                    
                        Fuel
                        {fuelLabel}
                    
                    
                        Service Due
                        {serviceDueLabel}
                    
                    
                        Status
                        {vehicleStatusLabel}
                    
                
            

            {/* RIGHT: OWNER INFO & VEHICLE PROFILE */}
            
                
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
                            
                                {isStreamConnected ? 'Connected' : 'Fallback Polling'}
                            
                        
                    
                
            
        

        
            
                
                    Admin Command Center
                    
                        Decision Ready
                    
                
            
            
                {adminKpis.map((kpi) => (
                    
                        {kpi.label}
                        {kpi.value}
                        {kpi.detail}
                    
                ))}
            
        

        
            
                
                    9-Point Telematics Snapshot
                    
                        
                            Sensors {availableMetricCount}/{totalMetricCount}
                        
                        
                            {hasFreshStream ? 'Live Stream Fresh' : 'Waiting Update'}
                        
                    
                
            
            
                {telematicsMetrics.map((metric) => {
                    const Icon = metric.icon;
                    const isDanger = metric.danger(metric.value);
                    const isMissing = metric.value === null;
                    const unitForProgress = metric.unit.toLowerCase();
                    const normalizedForProgress = metric.value === null
                        ? 0
                        : unitForProgress === 'c'
                            ? Math.max(0, Math.min(100, (metric.value / 120) * 100))
                            : unitForProgress === '%'
                                ? Math.max(0, Math.min(100, metric.value))
                                : unitForProgress === 'v'
                                    ? Math.max(0, Math.min(100, ((metric.value - 10) / 16) * 100))
                                    : unitForProgress === 'km/h'
                                        ? Math.max(0, Math.min(100, (metric.value / 160) * 100))
                                        : unitForProgress === 'psi'
                                            ? Math.max(0, Math.min(100, (metric.value / 120) * 100))
                                            : metric.key === 'rpm'
                                                ? Math.max(0, Math.min(100, (metric.value / 6000) * 100))
                                                : 0;
                    return (
                        
                            
                                
                                    
                                    {metric.label}
                                
                                
                                    {isDanger ? 'Alert' : isMissing ? 'No Data' : 'Live'}
                                
                            
                            
                                {formatTelematicsValue(metric.value, metric.unit, metric.key === 'rpm' ? 0 : 1)}
                            
                            
                                
                            
                        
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
                        
                    
                     onOpenDiagnosisAgent(vehicleId)} className="bg-blue-600 text-white hover:bg-blue-700">
                         Open Diagnosis Agent
                    
                
            
        

      
    
  );
}