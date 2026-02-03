/**
 * Auto-generated entity types
 * Contains all CMS collection interfaces in a single file 
 */

/**
 * Collection ID: missionevents
 * Interface for MissionEvents
 */
export interface MissionEvents {
    _id: string;
    _createdDate?: Date;
    _updatedDate?: Date;
    /** @wixFieldType datetime */
    eventTimestamp?: Date | string;
    /** @wixFieldType text */
    eventType?: string;
    /** @wixFieldType text */
    description?: string;
    /** @wixFieldType text */
    severityLevel?: string;
    /** @wixFieldType boolean */
    isAlert?: boolean;
    /** @wixFieldType text */
    autonomyState?: string;
}


/**
 * Collection ID: missions
 * Interface for Missions
 */
export interface Missions {
    _id: string;
    _createdDate?: Date;
    _updatedDate?: Date;
    /** @wixFieldType text */
    missionName?: string;
    /** @wixFieldType datetime */
    missionDateTime?: Date | string;
    /** @wixFieldType number */
    durationMinutes?: number;
    /** @wixFieldType text */
    status?: string;
    /** @wixFieldType text */
    location?: string;
    /** @wixFieldType image - Contains image URL, render with <Image> component, NOT as text */
    thumbnail?: string;
}


/**
 * Collection ID: systemspecs
 * Interface for SystemSpecifications
 */
export interface SystemSpecifications {
    _id: string;
    _createdDate?: Date;
    _updatedDate?: Date;
    /** @wixFieldType text */
    componentName?: string;
    /** @wixFieldType text */
    specificationValue?: string;
    /** @wixFieldType text */
    category?: string;
    /** @wixFieldType text */
    technicalNotes?: string;
    /** @wixFieldType url */
    documentationLink?: string;
}


/**
 * Collection ID: telemetrylogs
 * Interface for TelemetryLogs
 * Extended with all fields from master prompt
 */
export interface TelemetryLogs {
    _id: string;
    _createdDate?: Date;
    _updatedDate?: Date;
    /** @wixFieldType datetime */
    timestamp?: Date | string;

    // GPS Position
    /** @wixFieldType number */
    latitude?: number;
    /** @wixFieldType number */
    longitude?: number;

    // Flight Data
    /** @wixFieldType number */
    altitude?: number;
    /** @wixFieldType number */
    speed?: number;
    /** @wixFieldType number */
    velocity?: number;
    /** @wixFieldType number */
    heading?: number;

    // Environmental
    /** @wixFieldType number */
    windSpeed?: number;
    /** @wixFieldType number */
    windDirection?: number;
    /** @wixFieldType number */
    temperature?: number;
    /** @wixFieldType number */
    humidity?: number;

    // Weather Alerts
    /** @wixFieldType boolean */
    rainAlert?: boolean;
    /** @wixFieldType boolean */
    humidityAlert?: boolean;
    /** @wixFieldType number */
    fogDensity?: number;

    // Navigation & GNSS
    /** @wixFieldType number */
    gnssConfidence?: number;
    /** @wixFieldType text */
    riskLevel?: 'low' | 'medium' | 'high' | 'critical';
    /** @wixFieldType boolean */
    gnssLock?: boolean;

    // Autonomy
    /** @wixFieldType text */
    autonomyState?: string;

    // Obstacles
    /** @wixFieldType boolean */
    obstacleDetected?: boolean;
    /** @wixFieldType number */
    obstacleDistance?: number;
    /** @wixFieldType number */
    depthEstimate?: number;

    // System Health
    /** @wixFieldType number */
    batteryLevel?: number;
    /** @wixFieldType text */
    rpiStatus?: 'online' | 'offline' | 'warning';
    /** @wixFieldType text */
    esp32Status?: 'online' | 'offline' | 'warning';
    /** @wixFieldType number */
    signalStrength?: number;
}

/**
 * Mission Stage types from master prompt
 */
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

/**
 * System Health interface
 */
export interface SystemHealth {
    rpiStatus: 'online' | 'offline' | 'warning';
    rpiCpuUsage?: number;
    rpiMemoryUsage?: number;
    rpiTemperature?: number;
    esp32Status: 'online' | 'offline' | 'warning';
    esp32Uptime?: number;
    gnssLock: boolean;
    gnssSatellites?: number;
    gnssAccuracy?: number;
    signalStrength: number;
    latencyMs?: number;
    batteryLevel: number;
    batteryVoltage?: number;
    powerDraw?: number;
    estimatedFlightTime?: number;
    camerasOnline?: number;
    sensorsActive?: string[];
    lastUpdate?: Date | string;
}

/**
 * Real-time telemetry data type
 */
export interface RealtimeTelemetry {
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
