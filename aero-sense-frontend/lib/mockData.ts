/**
 * Mock data generator for demo/development mode
 * Generates realistic telemetry, events, and mission data
 */

// Local type definition to avoid circular import
interface TelemetryData {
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

// Base coordinates (configurable)
const BASE_LAT = 34.0522;
const BASE_LNG = -118.2437;

// State for continuity
let mockState = {
    altitude: 100,
    velocity: 30,
    heading: 0,
    batteryLevel: 100,
    latitude: BASE_LAT,
    longitude: BASE_LNG,
};

/**
 * Generate realistic mock telemetry data
 */
export function generateMockTelemetry(): TelemetryData {
    // Smooth updates with random drift
    mockState.altitude = clamp(mockState.altitude + randomDrift(-5, 5), 0, 500);
    mockState.velocity = clamp(mockState.velocity + randomDrift(-3, 3), 0, 80);
    mockState.heading = (mockState.heading + randomDrift(-5, 5) + 360) % 360;
    mockState.batteryLevel = Math.max(10, mockState.batteryLevel - random(0, 0.1));
    mockState.latitude = mockState.latitude + randomDrift(-0.0001, 0.0001);
    mockState.longitude = mockState.longitude + randomDrift(-0.0001, 0.0001);

    const gnssLock = random(0, 1) > 0.05;
    const obstacleDetected = random(0, 1) < 0.08;

    return {
        latitude: mockState.latitude,
        longitude: mockState.longitude,
        altitude: Math.round(mockState.altitude * 10) / 10,
        velocity: Math.round(mockState.velocity * 10) / 10,
        heading: Math.round(mockState.heading),
        windSpeed: Math.round(random(5, 25) * 10) / 10,
        windDirection: Math.round(random(0, 360)),
        temperature: Math.round(random(18, 32) * 10) / 10,
        humidity: Math.round(random(40, 80)),
        rainAlert: random(0, 1) < 0.02,
        humidityAlert: random(0, 1) < 0.05,
        fogDensity: Math.round(random(0, 30) * 10) / 10,
        gnssConfidence: gnssLock ? Math.round(random(85, 100) * 10) / 10 : Math.round(random(20, 60)),
        riskLevel: calculateRiskLevel(gnssLock, obstacleDetected, mockState.batteryLevel),
        gnssLock,
        autonomyState: gnssLock ?
            randomChoice(['navigating', 'navigating', 'holding']) :
            randomChoice(['vision_navigation', 'holding']),
        obstacleDetected,
        obstacleDistance: obstacleDetected ? Math.round(random(5, 50)) : undefined,
        batteryLevel: Math.round(mockState.batteryLevel * 10) / 10,
        rpiStatus: 'online',
        esp32Status: 'online',
        signalStrength: Math.round(random(80, 100) * 10) / 10,
        timestamp: new Date().toISOString(),
    };
}

/**
 * Generate a random mock event
 */
export function generateMockEvent() {
    const eventTypes = [
        { type: 'waypoint_reached', severity: 'info', message: 'Waypoint reached successfully' },
        { type: 'altitude_adjusted', severity: 'info', message: 'Altitude adjusted to optimal level' },
        { type: 'wind_gust', severity: 'warning', message: 'Strong wind gust detected' },
        { type: 'obstacle_detected', severity: 'warning', message: 'Obstacle detected ahead' },
        { type: 'gps_drift', severity: 'warning', message: 'Minor GPS drift detected' },
        { type: 'battery_update', severity: 'info', message: 'Battery level nominal' },
        { type: 'sensor_check', severity: 'info', message: 'Sensor check complete' },
        { type: 'vision_nav', severity: 'info', message: 'Vision navigation active' },
    ];

    const event = randomChoice(eventTypes);

    return {
        _id: `evt_${Date.now()}`,
        eventType: event.type,
        description: event.message,
        severityLevel: event.severity as 'info' | 'warning' | 'critical',
        isAlert: event.severity !== 'info',
        autonomyState: randomChoice(['navigating', 'holding', 'avoiding_obstacle']),
        timestamp: new Date().toISOString(),
    };
}

/**
 * Reset mock state (for new sessions)
 */
export function resetMockState() {
    mockState = {
        altitude: 100,
        velocity: 30,
        heading: 0,
        batteryLevel: 100,
        latitude: BASE_LAT,
        longitude: BASE_LNG,
    };
}

// Utility functions
function random(min: number, max: number): number {
    return Math.random() * (max - min) + min;
}

function randomDrift(min: number, max: number): number {
    return random(min, max);
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

function randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
}

function calculateRiskLevel(
    gnssLock: boolean,
    obstacleDetected: boolean,
    batteryLevel: number
): 'low' | 'medium' | 'high' | 'critical' {
    if (batteryLevel < 20) return 'critical';
    if (!gnssLock && obstacleDetected) return 'high';
    if (!gnssLock || obstacleDetected || batteryLevel < 30) return 'medium';
    return 'low';
}

export default {
    generateMockTelemetry,
    generateMockEvent,
    resetMockState,
};
