/**
 * AltitudeChart Component
 * Live-updating altitude history chart using Recharts
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Gauge } from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

interface TelemetryDataPoint {
    timestamp: string;
    altitude: number;
    velocity?: number;
}

interface AltitudeChartProps {
    data: TelemetryDataPoint[];
    showVelocity?: boolean;
    className?: string;
}

export function AltitudeChart({
    data,
    showVelocity = true,
    className = ''
}: AltitudeChartProps) {
    const chartData = useMemo(() => {
        return data.slice(0, 50).reverse().map((point, index) => ({
            time: new Date(point.timestamp).toLocaleTimeString('en-US', {
                minute: '2-digit',
                second: '2-digit',
            }),
            altitude: point.altitude,
            velocity: point.velocity || 0,
            index,
        }));
    }, [data]);

    const latestAltitude = data[0]?.altitude || 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-4 ${className}`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Gauge className="w-5 h-5 text-accent-teal" />
                    <h3 className="font-heading text-lg font-semibold">Altitude</h3>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold text-accent-teal font-mono">
                        {latestAltitude.toFixed(1)}
                    </div>
                    <div className="text-xs text-foreground/50">meters</div>
                </div>
            </div>

            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="altitudeGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00FFFF" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#00FFFF" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="velocityGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#39FF14" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(224, 224, 224, 0.1)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="time"
                            stroke="#E0E0E0"
                            style={{ fontSize: '10px' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#E0E0E0"
                            style={{ fontSize: '10px' }}
                            tickLine={false}
                            axisLine={false}
                            width={40}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(10, 10, 10, 0.95)',
                                border: '1px solid rgba(0, 255, 255, 0.2)',
                                borderRadius: '8px',
                                fontFamily: 'monospace',
                                fontSize: '12px',
                            }}
                            labelStyle={{ color: '#00FFFF' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="altitude"
                            stroke="#00FFFF"
                            strokeWidth={2}
                            fill="url(#altitudeGradient)"
                            name="Altitude (m)"
                            isAnimationActive={true}
                            animationDuration={300}
                        />
                        {showVelocity && (
                            <Area
                                type="monotone"
                                dataKey="velocity"
                                stroke="#39FF14"
                                strokeWidth={2}
                                fill="url(#velocityGradient)"
                                name="Velocity (km/h)"
                                isAnimationActive={true}
                                animationDuration={300}
                            />
                        )}
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {showVelocity && (
                <div className="flex items-center justify-center gap-6 mt-2 text-xs">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-0.5 bg-cyan-400 rounded-full" />
                        <span className="text-foreground/60">Altitude</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-0.5 bg-green-400 rounded-full" />
                        <span className="text-foreground/60">Velocity</span>
                    </div>
                </div>
            )}
        </motion.div>
    );
}

export default AltitudeChart;
