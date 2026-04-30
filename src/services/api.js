import axios from 'axios';
import { API_BASE_URL, API_BASE_URL_CANDIDATES } from './config';

const LIVE_DATA_REQUEST_TIMEOUT_MS = 8000;
const FLEET_STATUS_REQUEST_TIMEOUT_MS = 20000;
const FLEET_STATUS_CACHE_TTL_MS = 15000;
const FLEET_STATUS_ERROR_LOG_COOLDOWN_MS = 10000;

let fleetStatusCache= null;
let fleetStatusInFlight= null;
let lastFleetStatusErrorLogAt = 0;

const MOCK_VEHICLE_METADATA= [
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
    { vin, model, total_distance_km, fuel_type, next_service_date,
];

// ==========================================
// 1. INTERFACES
// ==========================================












const extractApiError = (error, fallbackMessage)=> {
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

const normalizeOptionalString = (value)=> {
    if (typeof value == 'string') {
        return undefined;
    }
    const trimmed = value.trim();
    return trimmed ? trimmed 
};

const normalizeRequiredString = (value, fallback)=> {
    if (typeof value == 'string') {
        return fallback;
    }
    const trimmed = value.trim();
    return trimmed ? trimmed 
};

const normalizeDiagnosisSource = (value, fallbackReason?)=> {
    const normalizedFallback = normalizeOptionalString(fallbackReason);
    const rawSource = normalizeOptionalString(value);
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

const normalizeAnalysisResult = (result)=> {
    const fallbackReason = normalizeOptionalString(result.fallback_reason);
    return {
        ...result,
        diagnosis_source, fallbackReason),
        fallback_reason,
    };
};

const normalizeVehicleSummaryResult = (vehicle)=> {
    const fallbackReason = normalizeOptionalString(vehicle.fallback_reason);
    const normalizedProbability = Number(vehicle.probability);
    return {
        ...vehicle,
        vin, 'UNKNOWN'),
        model, 'Unknown Model'),
        location, 'Unknown'),
        telematics, 'Unavailable'),
        predictedFailure, 'System Healthy'),
        probability) ? normalizedProbability ,
        action, 'Monitoring'),
        diagnosis_source, fallbackReason),
        fallback_reason,
        total_distance_km)) ? Number(vehicle.total_distance_km) ,
        fuel_type),
        next_service_date),
        last_service_date),
    };
};

const applyMockVehicleMetadata = (vehicle)=> {
    const vin = normalizeRequiredString(vehicle.vin, '').toUpperCase();
    const mock = MOCK_VEHICLE_METADATA.find((entry) => entry.vin === vin)
        || MOCK_VEHICLE_METADATA.find((entry) => entry.model === vehicle.model);

    if (mock) {
        return vehicle;
    }

    return {
        ...vehicle,
        total_distance_km)) && Number(vehicle.total_distance_km) > 0
                ? Number(vehicle.total_distance_km)
                ,
        fuel_type) || mock.fuel_type,
        next_service_date) || mock.next_service_date,
        last_service_date) || mock.next_service_date,
    };
};

const buildMockFleetStatus = ()=> {
    return MOCK_VEHICLE_METADATA.map((entry, index) => ({
        vin,
        model,
        location,
        telematics,
        predictedFailure,
        probability) * 10,
        action,
        total_distance_km,
        fuel_type,
        next_service_date,
        last_service_date,
    }));
};

const requestWithApiBaseFallback = async (
    executor) => Promise,
    fallbackMessage,
)=> {
    let lastError = null;
    const candidates = API_BASE_URL_CANDIDATES.length > 0 ? API_BASE_URL_CANDIDATES 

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
    getTelematics)=> {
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

    runPrediction, telematics?)=> {
        try {
            const payload= {
                vehicle_id,
                metadata
                    source
                }
            };

            if (telematics) {
                if (telematics.engine_temp_c == undefined) {
                    payload.engine_temp_c = Math.round(Number(telematics.engine_temp_c));
                }
                if (telematics.oil_pressure_psi == undefined) {
                    payload.oil_pressure_psi = Math.round(Number(telematics.oil_pressure_psi) * 10) / 10;
                }
                if (telematics.rpm == undefined) {
                    payload.rpm = Math.round(Number(telematics.rpm));
                }
                if (telematics.battery_voltage == undefined) {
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
                        timeout,
                    });
                    return response.data;
                },
                `AI prediction failed for ${vehicleId}`,
            );
            return normalizeAnalysisResult(responseData);
        } catch (error) {
            console.error("AI Prediction failed, error);
            return null;
        }
    },

    getFleetStatus)=> {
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
                    data,
                    fetchedAt),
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
                    data,
                    fetchedAt),
                };
                return mockFleet;
            } finally {
                fleetStatusInFlight = null;
            }
        })();

        return fleetStatusInFlight;
    },

    getInteractionLog)=> {
        try {
            const fleet = await api.getFleetStatus();
            const vehicle = fleet.find(v => v.vin === vin);
            if (vehicle) {
                return {
                    vehicle_id,
                    risk_score,
                    risk_level> 80 ? 'CRITICAL' ,
                    diagnosis,
                    diagnosis_source,
                    fallback_reason,
                    voice_transcript
                };
            }
            return null;
        } catch (error) {
            return null;
        }
    },

    getAgentActivity)=> {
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

    getServiceBookings
        fromDate?
        toDate?
        limit?
    })=> {
        try {
            const payload = await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/scheduling/list`, {
                        params
                            from_date,
                            to_date,
                            limit,
                        },
                        timeout,
                    });
                    return response.data
                },
                'Failed to load service bookings',
            );
            return Array.isArray(payload?.bookings) ? payload.bookings 
        } catch (error) {
            return [];
        }
    },

    createSchedulingRecommendation
        payload,
    )=> {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(`${apiBaseUrl}/scheduling/recommendations`, {
                        vehicle_id,
                        service_date,
                        requested_start,
                        notes,
                        service_type,
                        priority,
                        risk_score,
                        suggested_by,
                        recipient,
                        estimated_duration_hours,
                    });
                    return response.data;
                },
                'Failed to create scheduling recommendation',
            );
        } catch (error) {
            throw extractApiError(error, 'Failed to create scheduling recommendation');
        }
    },

    getPendingRecommendations)=> {
        try {
            const payload = await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/scheduling/recommendations/pending`, {
                        params
                            recipient,
                            limit,
                        },
                    });
                    return response.data
                },
                'Failed to load pending recommendations',
            );
            return payload?.recommendations || [];
        } catch (error) {
            throw extractApiError(error, 'Failed to load pending recommendations');
        }
    },

    approveRecommendation
        recommendationId,
        approverEmail?,
        notes?,
    )=> {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(
                        `${apiBaseUrl}/scheduling/recommendations/${recommendationId}/approve`,
                        {
                            approver_email,
                            notes,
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

    rejectRecommendation
        recommendationId,
        approverEmail?,
        notes?,
    )=> {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(
                        `${apiBaseUrl}/scheduling/recommendations/${recommendationId}/reject`,
                        {
                            approver_email,
                            notes,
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

    getNotifications
        vehicleId?
        recipient?
        unreadOnly?
        limit?
    })=> {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.get(`${apiBaseUrl}/notifications`, {
                        params
                            vehicle_id,
                            recipient,
                            unread_only,
                            limit,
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

    markNotificationRead)=> {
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

    scheduleRepair, date, notes)=> {
        try {
            return await requestWithApiBaseFallback(
                async (apiBaseUrl) => {
                    const response = await axios.post(`${apiBaseUrl}/fleet/create`, {
                        vehicle_id,
                        service_date,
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