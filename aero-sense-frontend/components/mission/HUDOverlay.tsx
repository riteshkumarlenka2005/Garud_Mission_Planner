/**
 * HUDOverlay Component
 * Telemetry heads-up display overlay for video stream
 */

import { motion } from 'framer-motion';
import {
    Navigation,
    Gauge,
    Wind,
    Satellite,
    Target,
    Battery,
    Thermometer,
    Compass
} from 'lucide-react';
import { RiskBadge, RiskLevel } from './RiskBadge';

interface TelemetryData {
    latitude: number;
    longitude: number;
    altitude: number;
    velocity?: number;
    heading: number;
    windSpeed: number;
    gnssConfidence: number;
    riskLevel: RiskLevel;
    missionStage: string;
    batteryLevel?: number;
    temperature?: number;
}

interface HUDOverlayProps {
    telemetry: TelemetryData | null;
    className?: string;
}

export function HUDOverlay({ telemetry, className = '' }: HUDOverlayProps) {
    if (!telemetry) {
        return (
            <div className={`absolute inset-0 pointer-events-none ${className}`}>
                <div className="absolute bottom-4 left-4 text-foreground/50 text-sm font-mono">
                    Awaiting telemetry data...
                </div>
            </div>
        );
    }

    const formatCoordinate = (value: number, isLatitude: boolean) => {
        const direction = isLatitude
            ? (value >= 0 ? 'N' : 'S')
            : (value >= 0 ? 'E' : 'W');
        return `${Math.abs(value).toFixed(6)}° ${direction}`;
    };

    const getHeadingDirection = (heading: number): string => {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(heading / 45) % 8;
        return directions[index];
    };

    return (
        <div className={`absolute inset-0 pointer-events-none ${className}`}>
            {/* Top Left - Position & Altitude */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="absolute top-16 left-4 space-y-2"
            >
                <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                        <Target className="w-3 h-3" />
                        <span className="uppercase tracking-wider">Position</span>
                    </div>
                    <div className="font-mono text-white text-sm space-y-0.5">
                        <div>LAT: {formatCoordinate(telemetry.latitude, true)}</div>
                        <div>LON: {formatCoordinate(telemetry.longitude, false)}</div>
                    </div>
                </div>

                <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                        <Gauge className="w-3 h-3" />
                        <span className="uppercase tracking-wider">Altitude</span>
                    </div>
                    <div className="font-mono text-white text-xl font-bold">
                        {telemetry.altitude.toFixed(1)} <span className="text-sm text-white/70">m</span>
                    </div>
                </div>
            </motion.div>

            {/* Top Right - Heading & Wind */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="absolute top-16 right-4 space-y-2"
            >
                <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                        <Compass className="w-3 h-3" />
                        <span className="uppercase tracking-wider">Heading</span>
                    </div>
                    <div className="font-mono text-white text-xl font-bold flex items-center gap-2">
                        {telemetry.heading.toFixed(0)}°
                        <span className="text-sm text-cyan-400">{getHeadingDirection(telemetry.heading)}</span>
                    </div>
                </div>

                <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                        <Wind className="w-3 h-3" />
                        <span className="uppercase tracking-wider">Wind</span>
                    </div>
                    <div className="font-mono text-white text-lg font-bold">
                        {telemetry.windSpeed.toFixed(1)} <span className="text-sm text-white/70">km/h</span>
                    </div>
                </div>
            </motion.div>

            {/* Bottom Left - GNSS & System Status */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="absolute bottom-4 left-4 space-y-2"
            >
                <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                        <Satellite className="w-3 h-3" />
                        <span className="uppercase tracking-wider">GNSS</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="font-mono text-white text-lg font-bold">
                            {telemetry.gnssConfidence.toFixed(0)}%
                        </div>
                        <div className="h-2 w-20 bg-black/50 rounded-full overflow-hidden">
                            <motion.div
                                className={`h-full rounded-full ${telemetry.gnssConfidence > 80 ? 'bg-green-500' :
                                        telemetry.gnssConfidence > 50 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                initial={{ width: 0 }}
                                animate={{ width: `${telemetry.gnssConfidence}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Battery if available */}
                {telemetry.batteryLevel !== undefined && (
                    <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                        <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                            <Battery className="w-3 h-3" />
                            <span className="uppercase tracking-wider">Battery</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="font-mono text-white text-lg font-bold">
                                {telemetry.batteryLevel.toFixed(0)}%
                            </div>
                            <div className="h-2 w-20 bg-black/50 rounded-full overflow-hidden">
                                <motion.div
                                    className={`h-full rounded-full ${telemetry.batteryLevel > 50 ? 'bg-green-500' :
                                            telemetry.batteryLevel > 20 ? 'bg-yellow-500' : 'bg-red-500'
                                        }`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${telemetry.batteryLevel}%` }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>

            {/* Bottom Right - Risk Level & Mission Stage */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="absolute bottom-4 right-4 space-y-2"
            >
                <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-cyan-500/20">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs mb-2">
                        <Navigation className="w-3 h-3" />
                        <span className="uppercase tracking-wider">Mission</span>
                    </div>
                    <div className="font-mono text-white text-sm font-medium capitalize">
                        {telemetry.missionStage.replace(/_/g, ' ')}
                    </div>
                </div>

                <div className="flex justify-end">
                    <RiskBadge level={telemetry.riskLevel} size="md" />
                </div>
            </motion.div>

            {/* Velocity indicator if available */}
            {telemetry.velocity !== undefined && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="absolute left-1/2 bottom-4 -translate-x-1/2"
                >
                    <div className="bg-black/60 backdrop-blur-sm rounded-lg px-4 py-2 border border-cyan-500/20">
                        <div className="font-mono text-white text-2xl font-bold text-center">
                            {telemetry.velocity.toFixed(1)}
                            <span className="text-sm text-white/70 ml-1">km/h</span>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

export default HUDOverlay;
