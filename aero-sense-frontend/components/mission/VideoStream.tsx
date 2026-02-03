/**
 * VideoStream Component
 * WebRTC video player with mock fallback for demo/hackathon presentations
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, VideoOff, Wifi, WifiOff, Radio } from 'lucide-react';

interface VideoStreamProps {
    streamUrl?: string;
    mockMode?: boolean;
    onConnectionChange?: (connected: boolean) => void;
    className?: string;
}

type ConnectionState = 'connecting' | 'live' | 'offline' | 'mock';

export function VideoStream({
    streamUrl,
    mockMode = true,
    onConnectionChange,
    className = '',
}: VideoStreamProps) {
    const [connectionState, setConnectionState] = useState<ConnectionState>(
        mockMode ? 'mock' : 'connecting'
    );
    const [latency, setLatency] = useState<number>(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>(0);

    // Mock video animation (animated gradient simulation)
    useEffect(() => {
        if (!mockMode || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let hue = 0;
        let time = 0;

        const animate = () => {
            time += 0.02;
            hue = (hue + 0.5) % 360;

            // Create dynamic gradient simulating drone camera view
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, `hsla(${hue}, 50%, 15%, 1)`);
            gradient.addColorStop(0.5, `hsla(${(hue + 60) % 360}, 40%, 20%, 1)`);
            gradient.addColorStop(1, `hsla(${(hue + 120) % 360}, 50%, 10%, 1)`);

            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Simulate scan lines
            ctx.fillStyle = 'rgba(0, 255, 255, 0.03)';
            for (let y = 0; y < canvas.height; y += 4) {
                ctx.fillRect(0, y, canvas.width, 1);
            }

            // Draw grid overlay
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            const gridSize = 50;
            for (let x = 0; x < canvas.width; x += gridSize) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
                ctx.stroke();
            }
            for (let y = 0; y < canvas.height; y += gridSize) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(canvas.width, y);
                ctx.stroke();
            }

            // Corner markers
            const markerSize = 30;
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
            ctx.lineWidth = 2;

            // Top-left
            ctx.beginPath();
            ctx.moveTo(10, 10 + markerSize);
            ctx.lineTo(10, 10);
            ctx.lineTo(10 + markerSize, 10);
            ctx.stroke();

            // Top-right
            ctx.beginPath();
            ctx.moveTo(canvas.width - 10 - markerSize, 10);
            ctx.lineTo(canvas.width - 10, 10);
            ctx.lineTo(canvas.width - 10, 10 + markerSize);
            ctx.stroke();

            // Bottom-left
            ctx.beginPath();
            ctx.moveTo(10, canvas.height - 10 - markerSize);
            ctx.lineTo(10, canvas.height - 10);
            ctx.lineTo(10 + markerSize, canvas.height - 10);
            ctx.stroke();

            // Bottom-right
            ctx.beginPath();
            ctx.moveTo(canvas.width - 10 - markerSize, canvas.height - 10);
            ctx.lineTo(canvas.width - 10, canvas.height - 10);
            ctx.lineTo(canvas.width - 10, canvas.height - 10 - markerSize);
            ctx.stroke();

            // Center crosshair
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.4)';
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY);
            ctx.lineTo(centerX + 20, centerY);
            ctx.moveTo(centerX, centerY - 20);
            ctx.lineTo(centerX, centerY + 20);
            ctx.stroke();

            // Simulated timestamp
            ctx.fillStyle = 'rgba(0, 255, 255, 0.7)';
            ctx.font = '12px monospace';
            ctx.fillText(
                `REC ● ${new Date().toISOString().slice(11, 19)}`,
                canvas.width - 140,
                canvas.height - 15
            );

            // MOCK label
            ctx.fillStyle = 'rgba(255, 200, 0, 0.8)';
            ctx.font = 'bold 14px monospace';
            ctx.fillText('SIMULATION MODE', 15, canvas.height - 15);

            animationRef.current = requestAnimationFrame(animate);
        };

        // Set canvas size
        canvas.width = 1280;
        canvas.height = 720;

        setConnectionState('mock');
        animate();

        // Simulate varying latency
        const latencyInterval = setInterval(() => {
            setLatency(Math.floor(Math.random() * 30) + 10);
        }, 2000);

        return () => {
            cancelAnimationFrame(animationRef.current);
            clearInterval(latencyInterval);
        };
    }, [mockMode]);

    // WebRTC connection (for real stream)
    useEffect(() => {
        if (mockMode || !streamUrl) return;

        // Placeholder for WebRTC connection logic
        setConnectionState('connecting');

        // Simulate connection attempt
        const timeout = setTimeout(() => {
            // In production, this would be actual WebRTC connection
            setConnectionState('offline');
            onConnectionChange?.(false);
        }, 5000);

        return () => clearTimeout(timeout);
    }, [streamUrl, mockMode, onConnectionChange]);

    const connectionColors = {
        connecting: 'bg-yellow-500',
        live: 'bg-green-500',
        offline: 'bg-red-500',
        mock: 'bg-cyan-500',
    };

    const connectionLabels = {
        connecting: 'Connecting...',
        live: 'LIVE',
        offline: 'Offline',
        mock: 'MOCK',
    };

    return (
        <div className={`relative w-full h-full bg-black rounded-2xl overflow-hidden ${className}`}>
            {/* Video/Canvas Container */}
            <div className="absolute inset-0">
                {mockMode ? (
                    <canvas
                        ref={canvasRef}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <video
                        ref={videoRef}
                        className="w-full h-full object-cover"
                        autoPlay
                        muted
                        playsInline
                    />
                )}
            </div>

            {/* Offline Overlay */}
            <AnimatePresence>
                {connectionState === 'offline' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center"
                    >
                        <VideoOff className="w-16 h-16 text-red-400 mb-4" />
                        <p className="text-foreground/70 font-paragraph">No video signal</p>
                        <p className="text-foreground/50 text-sm mt-2">Waiting for drone connection...</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Status Badges */}
            <div className="absolute top-4 left-4 flex items-center gap-3">
                {/* Connection State */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-full
                        bg-black/50 backdrop-blur-sm border border-white/10
                    `}
                >
                    <span className={`w-2 h-2 rounded-full ${connectionColors[connectionState]} animate-pulse`} />
                    <span className="text-xs font-medium text-white">
                        {connectionLabels[connectionState]}
                    </span>
                </motion.div>

                {/* Latency Badge */}
                {(connectionState === 'live' || connectionState === 'mock') && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/10"
                    >
                        <Radio className="w-3 h-3 text-cyan-400" />
                        <span className="text-xs font-medium text-white">{latency}ms</span>
                    </motion.div>
                )}
            </div>

            {/* Signal Indicator */}
            <div className="absolute top-4 right-4">
                <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/10"
                >
                    {connectionState === 'offline' ? (
                        <WifiOff className="w-4 h-4 text-red-400" />
                    ) : (
                        <Wifi className="w-4 h-4 text-green-400" />
                    )}
                </motion.div>
            </div>
        </div>
    );
}

export default VideoStream;
