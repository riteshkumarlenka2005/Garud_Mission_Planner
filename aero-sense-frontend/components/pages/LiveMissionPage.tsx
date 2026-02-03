/**
 * LiveMissionPage - The Critical Live Mission Interface
 * Two-panel layout: Left (images + events), Right (video + HUD)
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Play,
    Pause,
    Radio,
    Satellite,
    Activity,
    Power,
    RefreshCw
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { VideoStream } from '@/components/mission/VideoStream';
import { HUDOverlay } from '@/components/mission/HUDOverlay';
import { ImageFeed } from '@/components/mission/ImageFeed';
import { MissionLog } from '@/components/mission/MissionLog';
import { RiskBadge, RiskLevel } from '@/components/mission/RiskBadge';
import { useTelemetry, TelemetryData } from '@/hooks/useTelemetry';

interface MissionState {
    stage: string;
    status: 'idle' | 'active' | 'paused' | 'completed';
    missionId?: string;
    startTime?: string;
}

export default function LiveMissionPage() {
    const { telemetry, history, isConnected, isMockMode } = useTelemetry({ mockMode: true });
    const [missionState, setMissionState] = useState<MissionState>({
        stage: 'pre_flight_check',
        status: 'active',
        missionId: 'GARUD-2026-001',
        startTime: new Date().toISOString(),
    });
    const [elapsedTime, setElapsedTime] = useState(0);

    // Elapsed time counter
    useEffect(() => {
        if (missionState.status !== 'active') return;

        const interval = setInterval(() => {
            setElapsedTime(prev => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [missionState.status]);

    // Simulate mission stage progression
    useEffect(() => {
        const stages = [
            'pre_flight_check',
            'launch',
            'gps_flight',
            'surveillance_capture',
            'vision_navigation',
            'obstacle_avoidance',
        ];

        const interval = setInterval(() => {
            setMissionState(prev => {
                const currentIndex = stages.indexOf(prev.stage);
                const nextIndex = (currentIndex + 1) % stages.length;
                return { ...prev, stage: stages[nextIndex] };
            });
        }, 15000);

        return () => clearInterval(interval);
    }, []);

    const formatElapsedTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleMission = () => {
        setMissionState(prev => ({
            ...prev,
            status: prev.status === 'active' ? 'paused' : 'active',
        }));
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <div className="pt-20">
                {/* Mission Control Bar */}
                <section className="w-full px-4 lg:px-8 py-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-[140rem] mx-auto"
                    >
                        <div className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-4">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                {/* Mission Info */}
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-3 h-3 rounded-full ${missionState.status === 'active' ? 'bg-green-500 animate-pulse' :
                                                missionState.status === 'paused' ? 'bg-yellow-500' : 'bg-gray-500'
                                            }`} />
                                        <span className="font-heading font-bold text-lg">
                                            {missionState.missionId}
                                        </span>
                                    </div>
                                    <div className="hidden sm:block h-8 w-px bg-glass-border" />
                                    <div className="hidden sm:flex items-center gap-2 text-foreground/60">
                                        <Activity className="w-4 h-4" />
                                        <span className="text-sm capitalize">
                                            {missionState.stage.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                </div>

                                {/* Status Indicators */}
                                <div className="flex items-center gap-4">
                                    {/* Connection Status */}
                                    <div className="flex items-center gap-2">
                                        <Radio className={`w-4 h-4 ${isConnected ? 'text-green-400' : 'text-yellow-400'}`} />
                                        <span className="text-xs text-foreground/60">
                                            {isMockMode ? 'Mock Mode' : isConnected ? 'Connected' : 'Connecting...'}
                                        </span>
                                    </div>

                                    {/* Elapsed Time */}
                                    <div className="font-mono text-lg text-accent-teal font-bold">
                                        {formatElapsedTime(elapsedTime)}
                                    </div>

                                    {/* Control Buttons */}
                                    <button
                                        onClick={toggleMission}
                                        className={`
                                            flex items-center gap-2 px-4 py-2 rounded-xl font-heading font-semibold
                                            transition-all duration-300 hover:scale-105
                                            ${missionState.status === 'active'
                                                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30'
                                                : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                                            }
                                        `}
                                    >
                                        {missionState.status === 'active' ? (
                                            <>
                                                <Pause className="w-4 h-4" />
                                                <span className="hidden sm:inline">Pause</span>
                                            </>
                                        ) : (
                                            <>
                                                <Play className="w-4 h-4" />
                                                <span className="hidden sm:inline">Resume</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* Main Two-Panel Layout */}
                <section className="w-full px-4 lg:px-8 pb-8">
                    <div className="max-w-[140rem] mx-auto">
                        <div className="grid lg:grid-cols-[400px_1fr] xl:grid-cols-[450px_1fr] gap-6">
                            {/* Left Panel - Stacked (Images + Event Log) */}
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="space-y-6"
                            >
                                {/* Image Feed */}
                                <div className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-4">
                                    <ImageFeed maxImages={4} />
                                </div>

                                {/* Mission Event Log */}
                                <div className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-4 h-[400px]">
                                    <MissionLog maxEvents={30} />
                                </div>
                            </motion.div>

                            {/* Right Panel - Video Stream with HUD */}
                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="relative"
                            >
                                <div className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl overflow-hidden">
                                    <div className="relative aspect-video lg:aspect-[16/10]">
                                        {/* Video Stream */}
                                        <VideoStream mockMode={true} />

                                        {/* HUD Overlay */}
                                        <HUDOverlay
                                            telemetry={telemetry ? {
                                                latitude: telemetry.latitude,
                                                longitude: telemetry.longitude,
                                                altitude: telemetry.altitude,
                                                velocity: telemetry.velocity,
                                                heading: telemetry.heading,
                                                windSpeed: telemetry.windSpeed,
                                                gnssConfidence: telemetry.gnssConfidence,
                                                riskLevel: telemetry.riskLevel as RiskLevel,
                                                missionStage: missionState.stage,
                                                batteryLevel: telemetry.batteryLevel,
                                                temperature: telemetry.temperature,
                                            } : null}
                                        />
                                    </div>

                                    {/* Bottom Status Bar */}
                                    <div className="p-4 border-t border-glass-border">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            {/* System Health */}
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2">
                                                    <Satellite className={`w-4 h-4 ${telemetry?.gnssLock ? 'text-green-400' : 'text-red-400'
                                                        }`} />
                                                    <span className="text-xs text-foreground/60">
                                                        GNSS {telemetry?.gnssLock ? 'Lock' : 'No Lock'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Power className={`w-4 h-4 ${telemetry?.rpiStatus === 'online' ? 'text-green-400' : 'text-red-400'
                                                        }`} />
                                                    <span className="text-xs text-foreground/60">
                                                        RPi {telemetry?.rpiStatus || 'offline'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <RefreshCw className={`w-4 h-4 ${telemetry?.esp32Status === 'online' ? 'text-green-400' : 'text-red-400'
                                                        }`} />
                                                    <span className="text-xs text-foreground/60">
                                                        ESP32 {telemetry?.esp32Status || 'offline'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Current Risk Level */}
                                            <RiskBadge
                                                level={telemetry?.riskLevel as RiskLevel || 'low'}
                                                size="md"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Stats Grid */}
                                <div className="grid grid-cols-4 gap-3 mt-4">
                                    {[
                                        { label: 'Altitude', value: telemetry?.altitude?.toFixed(1) || '--', unit: 'm' },
                                        { label: 'Speed', value: telemetry?.velocity?.toFixed(1) || '--', unit: 'km/h' },
                                        { label: 'Battery', value: telemetry?.batteryLevel?.toFixed(0) || '--', unit: '%' },
                                        { label: 'Signal', value: telemetry?.signalStrength?.toFixed(0) || '--', unit: '%' },
                                    ].map((stat) => (
                                        <motion.div
                                            key={stat.label}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-glass-background border border-glass-border rounded-xl p-3 text-center"
                                        >
                                            <div className="text-xs text-foreground/50 mb-1">{stat.label}</div>
                                            <div className="font-mono text-xl font-bold text-accent-teal">
                                                {stat.value}
                                                <span className="text-xs text-foreground/50 ml-1">{stat.unit}</span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>
            </div>

            <Footer />
        </div>
    );
}
