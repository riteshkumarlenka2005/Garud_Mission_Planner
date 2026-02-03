/**
 * useMissionData hook
 * Real-time mission state and events subscription
 */

import { useState, useEffect, useCallback } from 'react';
import { getWebSocket, connectWebSocket } from '@/lib/websocket';
import { missionApi, eventsApi } from '@/lib/api';

export type MissionStage =
    | 'idle'
    | 'pre_flight_check'
    | 'launch'
    | 'gps_flight'
    | 'gps_denied_detected'
    | 'vision_navigation_active'
    | 'obstacle_interaction'
    | 'surveillance_capture'
    | 'payload_delivery'
    | 'mission_complete'
    | 'emergency_override';

export interface MissionState {
    stage: MissionStage;
    status: 'ready' | 'active' | 'paused' | 'completed' | 'failed' | 'emergency';
    missionId?: string;
    missionName?: string;
    startTime?: string;
    elapsedSeconds: number;
    progress: number;
    currentWaypoint: number;
    totalWaypoints: number;
}

export interface MissionEvent {
    _id?: string;
    eventType: string;
    description?: string;
    severityLevel: 'info' | 'warning' | 'critical';
    isAlert: boolean;
    autonomyState?: string;
    timestamp?: string;
}

interface UseMissionDataReturn {
    missionState: MissionState;
    events: MissionEvent[];
    isConnected: boolean;
    startMission: (name?: string) => Promise<void>;
    stopMission: () => Promise<void>;
    updateStage: (stage: MissionStage) => Promise<void>;
}

const defaultMissionState: MissionState = {
    stage: 'idle',
    status: 'ready',
    elapsedSeconds: 0,
    progress: 0,
    currentWaypoint: 0,
    totalWaypoints: 0,
};

export function useMissionData(): UseMissionDataReturn {
    const [missionState, setMissionState] = useState<MissionState>(defaultMissionState);
    const [events, setEvents] = useState<MissionEvent[]>([]);
    const [isConnected, setIsConnected] = useState(false);

    // Add event to list
    const addEvent = useCallback((event: MissionEvent) => {
        setEvents((prev: MissionEvent[]) => [event, ...prev].slice(0, 100));
    }, []);

    // Connect and subscribe to updates
    useEffect(() => {
        let unsubscribeMissionState: (() => void) | undefined;
        let unsubscribeEvent: (() => void) | undefined;
        let unsubscribeConnect: (() => void) | undefined;
        let unsubscribeDisconnect: (() => void) | undefined;

        const setup = async () => {
            try {
                const ws = getWebSocket();

                unsubscribeConnect = ws.onConnect(() => {
                    setIsConnected(true);
                });

                unsubscribeDisconnect = ws.onDisconnect(() => {
                    setIsConnected(false);
                });

                unsubscribeMissionState = ws.on('missionState', (data: MissionState) => {
                    setMissionState(data);
                });

                unsubscribeEvent = ws.on('event', (data: MissionEvent) => {
                    addEvent(data);
                });

                await connectWebSocket();

                // Fetch initial state
                const stateResponse = await missionApi.getState();
                if (stateResponse.success && stateResponse.data) {
                    setMissionState(stateResponse.data as MissionState);
                }

                // Fetch recent events
                const eventsResponse = await eventsApi.getRecent(50);
                if (eventsResponse.success && eventsResponse.data) {
                    const data = eventsResponse.data as { items: MissionEvent[] };
                    setEvents(data.items || []);
                }

            } catch (err) {
                console.error('Mission data setup failed:', err);
            }
        };

        setup();

        return () => {
            unsubscribeMissionState?.();
            unsubscribeEvent?.();
            unsubscribeConnect?.();
            unsubscribeDisconnect?.();
        };
    }, [addEvent]);

    // Start mission
    const startMission = useCallback(async (name?: string) => {
        try {
            const response = await missionApi.start(undefined, name);
            if (response.success && response.data) {
                const data = response.data as { missionState: MissionState };
                setMissionState(data.missionState);
            }
        } catch (err) {
            console.error('Failed to start mission:', err);
        }
    }, []);

    // Stop mission
    const stopMission = useCallback(async () => {
        try {
            const response = await missionApi.stop();
            if (response.success && response.data) {
                const data = response.data as { missionState: MissionState };
                setMissionState(data.missionState);
            }
        } catch (err) {
            console.error('Failed to stop mission:', err);
        }
    }, []);

    // Update stage
    const updateStage = useCallback(async (stage: MissionStage) => {
        try {
            const response = await missionApi.updateState({ stage });
            if (response.success && response.data) {
                const data = response.data as { missionState: MissionState };
                setMissionState(data.missionState);
            }
        } catch (err) {
            console.error('Failed to update stage:', err);
        }
    }, []);

    return {
        missionState,
        events,
        isConnected,
        startMission,
        stopMission,
        updateStage,
    };
}

export default useMissionData;
