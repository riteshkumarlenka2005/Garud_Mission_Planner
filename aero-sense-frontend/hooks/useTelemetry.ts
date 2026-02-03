/**
 * useTelemetry hook
 * Real-time telemetry subscription via WebSocket with mock fallback
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { getWebSocket, connectWebSocket } from '@/lib/websocket';
import { generateMockTelemetry } from '@/lib/mockData';

export interface TelemetryData {
    latitude: number;
    longitude: number;
    altitude: number;
    velocity: number;
    heading: number;
    windSpeed: number;
    windDirection: number;
    temperature?: number;
    humidity?: number;
    rainAlert: boolean;
    humidityAlert: boolean;
    fogDensity: number;
    gnssConfidence: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    gnssLock: boolean;
    autonomyState: string;
    obstacleDetected: boolean;
    obstacleDistance?: number;
    batteryLevel: number;
    rpiStatus: 'online' | 'offline' | 'warning';
    esp32Status: 'online' | 'offline' | 'warning';
    signalStrength: number;
    timestamp?: string;
}

interface UseTelemetryOptions {
    mockMode?: boolean;
    mockInterval?: number;
}

interface UseTelemetryReturn {
    telemetry: TelemetryData | null;
    history: TelemetryData[];
    isConnected: boolean;
    isMockMode: boolean;
    error: Error | null;
}

export function useTelemetry(options: UseTelemetryOptions = {}): UseTelemetryReturn {
    const { mockMode = true, mockInterval = 1000 } = options;

    const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
    const [history, setHistory] = useState<TelemetryData[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isMockMode, setIsMockMode] = useState(mockMode);
    const [error, setError] = useState<Error | null>(null);

    const mockIntervalRef = useRef<number | ReturnType<typeof setInterval> | null>(null);
    const historyMaxLength = 100;

    // Update history when new telemetry arrives
    const updateTelemetry = useCallback((data: TelemetryData) => {
        setTelemetry(data);
        setHistory((prev: TelemetryData[]) => {
            const newHistory = [data, ...prev];
            return newHistory.slice(0, historyMaxLength);
        });
    }, []);

    // Connect to WebSocket
    useEffect(() => {
        let unsubscribeTelemetry: (() => void) | undefined;
        let unsubscribeConnect: (() => void) | undefined;
        let unsubscribeDisconnect: (() => void) | undefined;

        const setupWebSocket = async () => {
            try {
                const ws = getWebSocket();

                unsubscribeConnect = ws.onConnect(() => {
                    setIsConnected(true);
                    setIsMockMode(false);
                    stopMockData();
                });

                unsubscribeDisconnect = ws.onDisconnect(() => {
                    setIsConnected(false);
                    if (mockMode) {
                        setIsMockMode(true);
                        startMockData();
                    }
                });

                unsubscribeTelemetry = ws.on('telemetry', (data: TelemetryData) => {
                    updateTelemetry(data);
                });

                await connectWebSocket();

            } catch (err) {
                console.warn('WebSocket connection failed, using mock mode');
                setError(err as Error);
                if (mockMode) {
                    setIsMockMode(true);
                    startMockData();
                }
            }
        };

        const startMockData = () => {
            if (mockIntervalRef.current) return;

            console.log('📊 Starting mock telemetry');
            mockIntervalRef.current = setInterval(() => {
                const mockData = generateMockTelemetry();
                updateTelemetry(mockData);
            }, mockInterval);

            // Immediately generate first data point
            updateTelemetry(generateMockTelemetry());
        };

        const stopMockData = () => {
            if (mockIntervalRef.current) {
                clearInterval(mockIntervalRef.current);
                mockIntervalRef.current = null;
            }
        };

        setupWebSocket();

        // Cleanup
        return () => {
            unsubscribeTelemetry?.();
            unsubscribeConnect?.();
            unsubscribeDisconnect?.();
            stopMockData();
        };
    }, [mockMode, mockInterval, updateTelemetry]);

    return {
        telemetry,
        history,
        isConnected,
        isMockMode,
        error
    };
}

export default useTelemetry;
