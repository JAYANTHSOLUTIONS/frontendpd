import axios from 'axios';
import { API_BASE_URL, API_BASE_URL_CANDIDATES } from './config';

const LIVE_DATA_REQUEST_TIMEOUT_MS = 8000;
const FLEET_STATUS_REQUEST_TIMEOUT_MS = 20000;
const FLEET_STATUS_CACHE_TTL_MS = 15000;
const FLEET_STATUS_ERROR_LOG_COOLDOWN_MS = 10000;

let fleetStatusCache: { data: VehicleSummary[]; fetchedAt: number } | null = null;
let fleetStatusInFlight: Promise | null = null;
let lastFleetStatusErrorLogAt = 0;

const MOCK_VEHICLE_METADATA: Array = [
    { vin: 'V-101', model: 'Scorpio N', total_distance_km: 12450, fuel_type: 'Diesel', next_service_date: '2026-05-22' },
    { vin: 'V-102', model: 'Scorpio Classic', total_distance_km: 9640, fuel_type: 'Diesel', next_service_date: '2026-05-28' },
    { vin: 'V-103', model: 'XUV 3XO', total_distance_km: 18210, fuel_type: 'Petrol', next_service_date: '2026-06-02' },
    { vin: 'V-104', model: 'XUV700', total_distance_km: 21890, fuel_type: 'Diesel', next_service_date: '2026-06-09' },
    { vin: 'V-301', model: 'City', total_distance_km: 20110, fuel_type: 'Petrol', next_service_date: '2026-05-27' },
    { vin: 'V-302', model: 'Elevate', total_distance_km: 15990, fuel_type: 'Petrol', next_service_date: '2026-06-04' },
    { vin: 'V-303', model: 'BE 6', total_distance_km: 8730, fuel_type: 'Electric', next_service_date: '2026-06-10' },
    { vin: 'V-304', model: 'Elevate', total_distance_km: 13380, fuel_type: 'Petrol', next_service_date: '2026-05-25' },
    { vin: 'V-403', model: 'XUV700', total_distance_km: 17640, fuel_type: 'Petrol', next_service_date: '2026-06-12' },
];

// ==========================================
// 1. INTERFACES
// ==========================================












const extractApiError = (error, fallbackMessage): Error => {
    if (axios.isAxiosError(error)) {
        const detail =
            (typeof error.response?.data?.detail === 'string' && error.response?.data?.detail) ||
            (typeof error.response?.data?.message === 'string' && error.response?.data?.message) ||
            error.message;
        return new Error(detail || fallbackMessage);
    }
    if (error instanceof Error) {
        return error;
    }
    return new Error(fallbackMessage);
};

const normalizeOptionalString = (value): string | undefined => {
    if (typeof value !== 'string') {
        return undefined;
    }
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
};

const normalizeRequiredString = (value, fallback): string => {
    if (typeof value !== 'string') {
        return fallback;
    }
    const trimmed = value.trim();
    return trimmed ? trimmed : fallback;
};

const normalizeDiagnosisSource = (value, fallbackReason?: string): string | undefined => {
    const normalizedFallback = normalizeOptionalString(fallbackReason);
    const rawSource = normalizeOptionalString(value);
    if (!rawSource) {
        return normalizedFallback ? 'rules_fallback' : undefined;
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

const normalizeAnalysisResult = (result): AnalysisResult => {
    const fallbackReason = normalizeOptionalString(result.fallback_reason);
    return {
        ...result,
        diagnosis_source: normalizeDiagnosisSource(result.diagnosis_source, fallbackReason),
        fallback_reason: fallbackReason,
    };
};

const normalizeVehicleSummaryResult = (vehicle): VehicleSummary => {
    const fallbackReason = normalizeOptionalString(vehicle.fallback_reason);
    const normalizedProbability = Number(vehicle.probability);
    return {
        ...vehicle,
        vin: normalizeRequiredString(vehicle.vin, 'UNKNOWN'),
        model: normalizeRequiredString(vehicle.model, 'Unknown Model'),
        location: normalizeRequiredString(vehicle.location, 'Unknown'),
        telematics: normalizeRequiredString(vehicle.telematics, 'Unavailable'),
        predictedFailure: normalizeRequiredString(vehicle.predictedFailure, 'System Healthy'),
        probability: Number.isFinite(normalizedProbability) ? normalizedProbability : 0,
        action: normalizeRequiredString(vehicle.action, 'Monitoring'),
        diagnosis_source: normalizeDiagnosisSource(vehicle.diagnosis_source, fallbackReason),
        fallback_reason: fallbackReason,
        total_distance_km: Number.isFinite(Number(vehicle.total_distance_km)) ? Number(vehicle.total_distance_km) : undefined,
        fuel_type: normalizeOptionalString(vehicle.fuel_type),
        next_service_date: normalizeOptionalString(vehicle.next_service_date),
        last_service_date: normalizeOptionalString(vehicle.last_service_date),
    };
};

const applyMockVehicleMetadata = (vehicle): VehicleSummary => {
    const vin = normalizeRequiredString(vehicle.vin, '').toUpperCase();
    const mock = MOCK_VEHICLE_METADATA.find((entry) => entry.vin === vin)
        || MOCK_VEHICLE_METADATA.find((entry) => entry.model === vehicle.model);

    if (!mock) {
        return vehicle;
    }

    return {
        ...vehicle,
        total_distance_km:
            Number.isFinite(Number(vehicle.total_distance_km)) && Number(vehicle.total_distance_km) > 0
                ? Number(vehicle.total_distance_km)
                : mock.total_distance_km,
        fuel_type: normalizeOptionalString(vehicle.fuel_type) || mock.fuel_type,
        next_service_date: normalizeOptionalString(vehicle.next_service_date) || mock.next_service_date,
        last_service_date: normalizeOptionalString(vehicle.last_service_date) || mock.next_service_date,
    };
};

const buildMockFleetStatus = (): VehicleSummary[] => {
    return MOCK_VEHICLE_METADATA.map((entry, index) => ({
        vin: entry.vin,
        model: entry.model,
        location: 'Unknown',
        telematics: 'Mock',
        predictedFailure: 'System Healthy',
        probability: 35 + (index % 4) * 10,
        action: 'Monitoring',
        total_distance_km: entry.total_distance_km,
        fuel_type: entry.fuel_type,
        next_service_date: entry.next_service_date,
        last_service_date: entry.next_service_date,
    }));
};

const requestWithApiBaseFallback = async (
    executor: (apiBaseUrl) => Promise,
    fallbackMessage,
): Promise => {
    let lastError = null;
    const candidates = API_BASE_URL_CANDIDATES.length > 0 ? API_BASE_URL_CANDIDATES : [API_BASE_URL];

    for (const candidate of candidates) {
        try {
            return await executor(candidate);
        } catch (error) {
            lastError = error;
        }
    }

    throw extractApiError(lastError, fallbackMessage);
};

// ==========================================
// 2. API SERVICE
// ==========================================

export const api = {
    getTelematics: async (vehicleId): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/telematics/${vehicleId}`, {
                        timeout,
                    });
                    return response.data;
                },
                `Failed to fetch telematics for ${vehicleId}`,
            );
        } catch (error) {
            console.error(`Failed to fetch telematics for ${vehicleId}`, error);
            return null;
        }
    },

    runPrediction: async (vehicleId, telematics?: Partial): Promise => {
        try {
            const payload: Record = {
                vehicle_id: vehicleId,
                metadata: {
                    source: 'frontend_manual_diagnosis'
                }
            };

            if (telematics) {
                if (telematics.engine_temp_c !== undefined) {
                    payload.engine_temp_c = Math.round(Number(telematics.engine_temp_c));
                }
                if (telematics.oil_pressure_psi !== undefined) {
                    payload.oil_pressure_psi = Math.round(Number(telematics.oil_pressure_psi) * 10) / 10;
                }
                if (telematics.rpm !== undefined) {
                    payload.rpm = Math.round(Number(telematics.rpm));
                }
                if (telematics.battery_voltage !== undefined) {
                    payload.battery_voltage = Math.round(Number(telematics.battery_voltage) * 10) / 10;
                }

                if (Array.isArray(telematics.active_dtc_codes) && telematics.active_dtc_codes.length > 0) {
                    payload.dtc_readable = String(telematics.active_dtc_codes[0]);
                } else if (typeof telematics.active_dtc_codes === 'string' && telematics.active_dtc_codes.trim()) {
                    payload.dtc_readable = telematics.active_dtc_codes.trim();
                }
            }

            const responseData = await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(`${apiBaseUrl}/predictive/run`, payload, {
                        timeout: 65000,
                    });
                    return response.data;
                },
                `AI prediction failed for ${vehicleId}`,
            );
            return normalizeAnalysisResult(responseData);
        } catch (error) {
            console.error("AI Prediction failed:", error);
            return null;
        }
    },

    getFleetStatus: async (): Promise => {
        const now = Date.now();
        const hasFreshCache =
            fleetStatusCache && now - fleetStatusCache.fetchedAt  {
            try {
                const fleet = await requestWithApiBaseFallback(
                    async (apiBaseUrl) => {
                        const response = await axios.get(`${apiBaseUrl}/fleet/status`, {
                            timeout,
                        });
                        return response.data[];
                    },
                    'Failed to load fleet status',
                );

                const normalizedFleet = fleet.map(normalizeVehicleSummaryResult).map(applyMockVehicleMetadata);
                fleetStatusCache = {
                    data: normalizedFleet,
                    fetchedAt: Date.now(),
                };
                return normalizedFleet;
            } catch (error) {
                const shouldLog = Date.now() - lastFleetStatusErrorLogAt > FLEET_STATUS_ERROR_LOG_COOLDOWN_MS;
                if (shouldLog) {
                    console.error('Failed to load fleet status', error);
                    lastFleetStatusErrorLogAt = Date.now();
                }

                if (fleetStatusCache?.data?.length) {
                    return fleetStatusCache.data;
                }

                const mockFleet = buildMockFleetStatus();
                fleetStatusCache = {
                    data: mockFleet,
                    fetchedAt: Date.now(),
                };
                return mockFleet;
            } finally {
                fleetStatusInFlight = null;
            }
        })();

        return fleetStatusInFlight;
    },

    getInteractionLog: async (vin): Promise => {
        try {
            const fleet = await api.getFleetStatus();
            const vehicle = fleet.find(v => v.vin === vin);
            if (vehicle) {
                return {
                    vehicle_id: vehicle.vin,
                    risk_score: vehicle.probability,
                    risk_level: vehicle.probability > 80 ? 'CRITICAL' : 'MEDIUM',
                    diagnosis: vehicle.predictedFailure,
                    diagnosis_source: vehicle.diagnosis_source,
                    fallback_reason: vehicle.fallback_reason,
                    voice_transcript: vehicle.voice_transcript || []
                };
            }
            return null;
        } catch (error) {
            return null;
        }
    },

    getAgentActivity: async (): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/fleet/activity`, {
                        timeout,
                    });
                    return response.data[];
                },
                'Failed to load agent activity',
            );
        } catch (error) {
            return [];
        }
    },

    getServiceBookings: async (params?: {
        fromDate?: string;
        toDate?: string;
        limit?: number;
    }): Promise => {
        try {
            const payload = await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/scheduling/list`, {
                        params: {
                            from_date: params?.fromDate,
                            to_date: params?.toDate,
                            limit: params?.limit || 500,
                        },
                        timeout,
                    });
                    return response.data as { bookings?: ServiceBooking[] };
                },
                'Failed to load service bookings',
            );
            return Array.isArray(payload?.bookings) ? payload.bookings : [];
        } catch (error) {
            return [];
        }
    },

    createSchedulingRecommendation: async (
        payload,
    ): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(`${apiBaseUrl}/scheduling/recommendations`, {
                        vehicle_id: payload.vehicleId,
                        service_date: payload.serviceDate,
                        requested_start: payload.requestedStart,
                        notes: payload.notes || '',
                        service_type: payload.serviceType,
                        priority: payload.priority || 'medium',
                        risk_score: payload.riskScore || 0,
                        suggested_by: payload.suggestedBy,
                        recipient: payload.recipient,
                        estimated_duration_hours: payload.estimatedDurationHours,
                    });
                    return response.data;
                },
                'Failed to create scheduling recommendation',
            );
        } catch (error) {
            throw extractApiError(error, 'Failed to create scheduling recommendation');
        }
    },

    getPendingRecommendations: async (recipient?: string): Promise => {
        try {
            const payload = await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/scheduling/recommendations/pending`, {
                        params: {
                            recipient: recipient || undefined,
                            limit: 100,
                        },
                    });
                    return response.data as { recommendations?: SchedulingRecommendation[] };
                },
                'Failed to load pending recommendations',
            );
            return payload?.recommendations || [];
        } catch (error) {
            throw extractApiError(error, 'Failed to load pending recommendations');
        }
    },

    approveRecommendation: async (
        recommendationId,
        approverEmail?: string,
        notes?: string,
    ): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(
                        `${apiBaseUrl}/scheduling/recommendations/${recommendationId}/approve`,
                        {
                            approver_email: approverEmail,
                            notes: notes || '',
                        },
                    );
                    return response.data;
                },
                'Failed to approve recommendation',
            );
        } catch (error) {
            throw extractApiError(error, 'Failed to approve recommendation');
        }
    },

    rejectRecommendation: async (
        recommendationId,
        approverEmail?: string,
        notes?: string,
    ): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(
                        `${apiBaseUrl}/scheduling/recommendations/${recommendationId}/reject`,
                        {
                            approver_email: approverEmail,
                            notes: notes || '',
                        },
                    );
                    return response.data;
                },
                'Failed to reject recommendation',
            );
        } catch (error) {
            throw extractApiError(error, 'Failed to reject recommendation');
        }
    },

    getNotifications: async (params?: {
        vehicleId?: string;
        recipient?: string;
        unreadOnly?: boolean;
        limit?: number;
    }): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/notifications`, {
                        params: {
                            vehicle_id: params?.vehicleId,
                            recipient: params?.recipient,
                            unread_only: params?.unreadOnly,
                            limit: params?.limit || 50,
                        },
                    });
                    return response.data[];
                },
                'Failed to fetch notifications',
            );
        } catch (error) {
            throw extractApiError(error, 'Failed to fetch notifications');
        }
    },

    markNotificationRead: async (notificationId): Promise => {
        try {
            await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    await axios.patch(`${apiBaseUrl}/notifications/${notificationId}/read`);
                },
                'Failed to mark notification',
            );
        } catch (error) {
            throw extractApiError(error, 'Failed to mark notification');
        }
    },

    scheduleRepair: async (vehicleId, date, notes): Promise => {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(`${apiBaseUrl}/fleet/create`, {
                        vehicle_id: vehicleId,
                        service_date: date,
                        notes,
                    });
                    return response.data;
                },
                `Failed to book slot for ${vehicleId}`,
            );
        } catch (error) {
            throw extractApiError(error, `Failed to book slot for ${vehicleId}`);
        }
    }
};